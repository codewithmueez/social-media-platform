const express = require("express");
const mongoose = require("mongoose");
const Comment = require("../models/Comment");

const router = express.Router();

// DELETE /api/comments/:id   (only the comment's author)
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid comment id." });
    }

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ error: "Comment not found." });
    }
    if (comment.author.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ error: "You can only delete your own comments." });
    }

    await comment.deleteOne();
    res.json({ message: "Comment deleted." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
