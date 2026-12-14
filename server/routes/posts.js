const express = require("express");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const Post = require("../models/Post");
const User = require("../models/User");
const Comment = require("../models/Comment");
const { uploadMedia, mediaKind, UPLOAD_DIR } = require("../middleware/upload");

const router = express.Router();

const AUTHOR_FIELDS = "name username";
const MAX_CAPTION = 2000;

// ----- helpers -----
function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid post id." });
  }
  next();
}

function readCaption(body) {
  const raw = body && body.caption;
  return typeof raw === "string" ? raw.trim() : "";
}

// Delete a stored file (only inside our uploads folder; demo URLs are ignored)
function removeFile(mediaPath) {
  if (!mediaPath || !mediaPath.startsWith("/uploads/")) return;
  const file = path.join(UPLOAD_DIR, path.basename(mediaPath));
  fs.unlink(file, (error) => {
    if (error && error.code !== "ENOENT")
      console.error("Could not delete file:", error.message);
  });
}

// If a request fails AFTER multer saved its file, don't leave an orphan behind
function removeUploaded(req) {
  if (req.file) fs.unlink(req.file.path, () => {});
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isOwner(post, user) {
  return post.author.toString() === user._id.toString();
}

// Adds a commentsCount to each post, using ONE query for all posts
async function withCommentCounts(posts) {
  const ids = posts.map((post) => post._id);

  const counts = await Comment.aggregate([
    { $match: { post: { $in: ids } } },
    { $group: { _id: "$post", count: { $sum: 1 } } },
  ]);

  const byPost = new Map(
    counts.map((item) => [item._id.toString(), item.count]),
  );

  return posts.map((post) => ({
    ...post.toObject(),
    commentsCount: byPost.get(post._id.toString()) || 0,
  }));
}

// ----- routes (all protected: server.js mounts them behind protect) -----

// GET /api/posts            (optional: ?search=ali, matches caption or author)
router.get("/", async (req, res, next) => {
  try {
    const search = (req.query.search || "").toString().trim();
    let filter = {};

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      const matchingUsers = await User.find({
        $or: [{ name: regex }, { username: regex }],
      }).select("_id");

      filter = {
        $or: [
          { caption: regex },
          { author: { $in: matchingUsers.map((u) => u._id) } },
        ],
      };
    }

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .populate("author", AUTHOR_FIELDS);

    res.json(await withCommentCounts(posts));
  } catch (error) {
    next(error);
  }
});

// GET /api/posts/:id
router.get("/:id", checkId, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      "author",
      AUTHOR_FIELDS,
    );

    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    const [postWithCount] = await withCommentCounts([post]);
    res.json(postWithCount);
  } catch (error) {
    next(error);
  }
});

// POST /api/posts   (multipart/form-data: caption, media)
router.post("/", uploadMedia, async (req, res, next) => {
  try {
    const caption = readCaption(req.body);
    const errors = [];

    if (caption.length > MAX_CAPTION) {
      errors.push(`Caption must be at most ${MAX_CAPTION} characters.`);
    }
    if (!caption && !req.file) {
      errors.push("Write something or add a photo or video.");
    }

    if (errors.length > 0) {
      removeUploaded(req);
      return res.status(400).json({ errors });
    }

    const post = await Post.create({
      caption,
      media: req.file ? `/uploads/${req.file.filename}` : "",
      mediaType: req.file ? mediaKind(req.file.mimetype) : "",
      author: req.user._id,
    });

    await post.populate("author", AUTHOR_FIELDS);

    const [created] = await withCommentCounts([post]);
    res.status(201).json(created);
  } catch (error) {
    removeUploaded(req);
    next(error);
  }
});

// PUT /api/posts/:id   (owner only)
// Fields: caption, media (a new file replaces the old one), removeMedia ("true")
router.put("/:id", checkId, uploadMedia, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      removeUploaded(req);
      return res.status(404).json({ error: "Post not found." });
    }
    if (!isOwner(post, req.user)) {
      removeUploaded(req);
      return res
        .status(403)
        .json({ error: "You can only edit your own posts." });
    }

    const caption = readCaption(req.body);
    const removeMedia = req.body && req.body.removeMedia === "true";
    const errors = [];

    if (caption.length > MAX_CAPTION) {
      errors.push(`Caption must be at most ${MAX_CAPTION} characters.`);
    }

    // Will the post still have media after this edit?
    const willHaveMedia = req.file
      ? true
      : removeMedia
        ? false
        : Boolean(post.media);
    if (!caption && !willHaveMedia) {
      errors.push("Write something or add a photo or video.");
    }

    if (errors.length > 0) {
      removeUploaded(req);
      return res.status(400).json({ errors });
    }

    const oldMedia = post.media;
    post.caption = caption;

    if (req.file) {
      post.media = `/uploads/${req.file.filename}`;
      post.mediaType = mediaKind(req.file.mimetype);
    } else if (removeMedia) {
      post.media = "";
      post.mediaType = "";
    }

    await post.save();

    // Delete the old file only AFTER the save succeeded
    if (req.file || removeMedia) removeFile(oldMedia);

    await post.populate("author", AUTHOR_FIELDS);

    const [updated] = await withCommentCounts([post]);
    res.json(updated);
  } catch (error) {
    removeUploaded(req);
    next(error);
  }
});

// DELETE /api/posts/:id   (owner only; also removes its comments and media)
router.delete("/:id", checkId, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }
    if (!isOwner(post, req.user)) {
      return res
        .status(403)
        .json({ error: "You can only delete your own posts." });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    removeFile(post.media);

    res.json({ message: "Post deleted." });
  } catch (error) {
    next(error);
  }
});

// POST /api/posts/:id/like   (toggle: like, or unlike if already liked)
router.post("/:id/like", checkId, async (req, res, next) => {
  try {
    const userId = req.user._id;

    // The filter only matches if this user has NOT liked yet, and $addToSet
    // never stores the same id twice, so a user can like a post only once.
    let post = await Post.findOneAndUpdate(
      { _id: req.params.id, likes: { $ne: userId } },
      { $addToSet: { likes: userId } },
      { new: true },
    );
    let liked = true;

    if (!post) {
      // Either the post doesn't exist, or the user already liked it: unlike
      post = await Post.findOneAndUpdate(
        { _id: req.params.id },
        { $pull: { likes: userId } },
        { new: true },
      );
      liked = false;
    }

    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    res.json({ liked, likesCount: post.likes.length });
  } catch (error) {
    next(error);
  }
});

// GET /api/posts/:id/comments   (newest first)
router.get("/:id/comments", checkId, async (req, res, next) => {
  try {
    const exists = await Post.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ error: "Post not found." });
    }

    const comments = await Comment.find({ post: req.params.id })
      .sort({ createdAt: -1 })
      .populate("author", AUTHOR_FIELDS);

    res.json(comments);
  } catch (error) {
    next(error);
  }
});

// POST /api/posts/:id/comments
router.post("/:id/comments", checkId, async (req, res, next) => {
  try {
    const exists = await Post.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ error: "Post not found." });
    }

    const raw = (req.body || {}).text;
    const text = typeof raw === "string" ? raw.trim() : "";

    if (text.length < 1 || text.length > 300) {
      return res
        .status(400)
        .json({ errors: ["Comment must be 1 to 300 characters."] });
    }

    const comment = await Comment.create({
      text,
      post: req.params.id,
      author: req.user._id,
    });

    await comment.populate("author", AUTHOR_FIELDS);
    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
