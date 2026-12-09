const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Post = require("../models/Post");

const router = express.Router();

// Reject ids like "abc" before they reach MongoDB (they would cause a 500)
function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid user id." });
  }
  next();
}

function toProfile(user, postsCount) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    bio: user.bio,
    followersCount: user.followers.length,
    followingCount: user.following.length,
    postsCount,
    createdAt: user.createdAt,
  };
}

// GET /api/users/:id   (protected)
// GET /api/users/:id/posts   (protected)
router.get("/:id/posts", checkId, async (req, res, next) => {
  try {
    const exists = await User.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ error: "User not found." });
    }

    const posts = await Post.find({ author: req.params.id })
      .sort({ createdAt: -1 })
      .populate("author", "name username");

    res.json(posts);
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/:id   (protected, own profile only)
router.put("/:id", checkId, async (req, res, next) => {
  try {
    // Ownership check: you can only edit yourself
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

    // Only name and bio can change here: never username, email or password
    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    const postsCount = await Post.countDocuments({ author: user._id });
    res.json(toProfile(user, postsCount));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
