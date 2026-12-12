const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Post = require("../models/Post");
const Comment = require("../models/Comment");

const router = express.Router();

function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid user id." });
  }
  next();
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

// Builds the profile for the stats table, as seen by the logged-in viewer
async function buildProfile(user, viewer) {
  const [postsCount, likesAgg, commentsCount] = await Promise.all([
    Post.countDocuments({ author: user._id }),
    Post.aggregate([
      { $match: { author: user._id } },
      { $group: { _id: null, total: { $sum: { $size: "$likes" } } } },
    ]),
    Comment.countDocuments({ author: user._id }),
  ]);

  const isOwnProfile = user._id.equals(viewer._id);

  const profile = {
    id: user._id,
    name: user.name,
    username: user.username,
    bio: user.bio,
    postsCount,
    likesReceived: likesAgg.length ? likesAgg[0].total : 0,
    commentsCount,
    followersCount: user.followers.length,
    followingCount: user.following.length,
    isOwnProfile,
    isFollowing: user.followers.some((id) => id.equals(viewer._id)),
    createdAt: user.createdAt,
  };

  if (isOwnProfile) {
    profile.email = user.email; // private: only you see your own email
  }
  return profile;
}

// One row of a followers/following list
function toListItem(person, viewer) {
  return {
    id: person._id,
    name: person.name,
    username: person.username,
    bio: person.bio,
    isFollowedByMe: viewer.following.some((id) => id.equals(person._id)),
  };
}

// GET /api/users/:id
router.get("/:id", checkId, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json(await buildProfile(user, req.user));
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/:id   (own profile only: name and bio)
router.put("/:id", checkId, async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res
        .status(403)
        .json({ error: "You can only edit your own profile." });
    }

    const { name, bio } = req.body || {};
    const updates = {};
    const errors = [];

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        errors.push("Name must be at least 2 characters.");
      } else {
        updates.name = name.trim();
      }
    }

    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.trim().length > 160) {
        errors.push("Bio must be at most 160 characters.");
      } else {
        updates.bio = bio.trim();
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "Send a name or a bio to update." });
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.json(await buildProfile(user, req.user));
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:id/posts   (now includes commentsCount)
router.get("/:id/posts", checkId, async (req, res, next) => {
  try {
    const exists = await User.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ error: "User not found." });
    }

    const posts = await Post.find({ author: req.params.id })
      .sort({ createdAt: -1 })
      .populate("author", "name username");

    res.json(await withCommentCounts(posts));
  } catch (error) {
    next(error);
  }
});

// POST /api/users/:id/follow   (toggle: follow, or unfollow if already following)
router.post("/:id/follow", checkId, async (req, res, next) => {
  try {
    const targetId = req.params.id;
    const myId = req.user._id;

    if (myId.toString() === targetId) {
      return res.status(400).json({ error: "You cannot follow yourself." });
    }

    const target = await User.findById(targetId).select("followers");
    if (!target) {
      return res.status(404).json({ error: "User not found." });
    }

    const alreadyFollowing = target.followers.some((id) => id.equals(myId));

    // $addToSet never stores the same id twice, so you can't follow twice
    if (alreadyFollowing) {
      await Promise.all([
        User.updateOne({ _id: targetId }, { $pull: { followers: myId } }),
        User.updateOne({ _id: myId }, { $pull: { following: targetId } }),
      ]);
    } else {
      await Promise.all([
        User.updateOne({ _id: targetId }, { $addToSet: { followers: myId } }),
        User.updateOne({ _id: myId }, { $addToSet: { following: targetId } }),
      ]);
    }

    const updated = await User.findById(targetId).select("followers");
    res.json({
      following: !alreadyFollowing,
      followersCount: updated.followers.length,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:id/followers
router.get("/:id/followers", checkId, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select("followers")
      .populate("followers", "name username bio");

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json(user.followers.map((person) => toListItem(person, req.user)));
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:id/following
router.get("/:id/following", checkId, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select("following")
      .populate("following", "name username bio");

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json(user.following.map((person) => toListItem(person, req.user)));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
