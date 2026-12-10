const express = require("express");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const Post = require("../models/Post");
const User = require("../models/User");
const Comment = require("../models/Comment");
const { uploadImage, UPLOAD_DIR } = require("../middleware/upload");

const router = express.Router();

const AUTHOR_FIELDS = "name username";

// ----- helpers -----
function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid post id." });
  }
  next();
}

function validatePost(body) {
  const { title, content } = body || {};
  const errors = [];

  if (
    typeof title !== "string" ||
    title.trim().length < 3 ||
    title.trim().length > 120
  ) {
    errors.push("Title must be 3 to 120 characters.");
  }
  if (typeof content !== "string" || content.trim().length < 10) {
    errors.push("Content must be at least 10 characters.");
  }
  return errors;
}

// Delete a stored image file (only inside our uploads folder)
function removeFile(imagePath) {
  if (!imagePath || !imagePath.startsWith("/uploads/")) return;
  const file = path.join(UPLOAD_DIR, path.basename(imagePath));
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

// GET /api/posts            (optional: ?search=ali, matches title or author)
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
          { title: regex },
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

// POST /api/posts   (multipart/form-data: title, content, image)
router.post("/", uploadImage, async (req, res, next) => {
  try {
    const errors = validatePost(req.body);
    if (errors.length > 0) {
      removeUploaded(req);
      return res.status(400).json({ errors });
    }

    const post = await Post.create({
      title: req.body.title.trim(),
      content: req.body.content.trim(),
      image: req.file ? `/uploads/${req.file.filename}` : "",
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

// PUT /api/posts/:id   (owner only; a new image replaces the old one)
router.put("/:id", checkId, uploadImage, async (req, res, next) => {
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

    const errors = validatePost(req.body);
    if (errors.length > 0) {
      removeUploaded(req);
      return res.status(400).json({ errors });
    }

    const oldImage = post.image;
    post.title = req.body.title.trim();
    post.content = req.body.content.trim();
    if (req.file) {
      post.image = `/uploads/${req.file.filename}`;
    }

    await post.save();
    if (req.file) removeFile(oldImage); // only after the save succeeded

    await post.populate("author", AUTHOR_FIELDS);

    const [updated] = await withCommentCounts([post]);
    res.json(updated);
  } catch (error) {
    removeUploaded(req);
    next(error);
  }
});

// DELETE /api/posts/:id   (owner only; also removes its comments and image)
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
    removeFile(post.image);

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
