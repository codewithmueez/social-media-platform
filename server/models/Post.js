const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    // The text of the post (optional when the post has a photo or video)
    caption: {
      type: String,
      trim: true,
      default: "",
      maxlength: [2000, "Caption must be at most 2000 characters"],
    },
    // Path of the uploaded file (e.g. /uploads/ab12.mp4) or a full URL for demo data
    media: {
      type: String,
      default: "",
    },
    mediaType: {
      type: String,
      enum: {
        values: ["image", "video", ""],
        message: "Invalid media type",
      },
      default: "",
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author is required"],
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Post", postSchema);
