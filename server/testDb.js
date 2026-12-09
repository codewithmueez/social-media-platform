require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const User = require("./models/User");
const Post = require("./models/Post");
const Comment = require("./models/Comment");

async function run() {
  await connectDB();

  let user;
  let post;
  let comment;

  try {
    user = await User.create({
      name: "Test Student",
      username: "TestStudent",
      email: "test@uni.edu",
      password: "will-be-hashed-on-day-13",
    });

    post = await Post.create({
      title: "My first database post",
      content: "This post is stored in MongoDB Atlas.",
      author: user._id,
    });

    comment = await Comment.create({
      text: "Nice post!",
      post: post._id,
      author: user._id,
    });

    const found = await Post.findById(post._id).populate(
      "author",
      "name username",
    );
    console.log("Post with author:", found.toObject());

    try {
      await User.create({ name: "X" });
    } catch (error) {
      console.log(
        "Validation works. Missing or invalid:",
        Object.keys(error.errors),
      );
    }
  } finally {
    if (comment) await Comment.deleteOne({ _id: comment._id });
    if (post) await Post.deleteOne({ _id: post._id });
    if (user) await User.deleteOne({ _id: user._id });
    await mongoose.disconnect();
    console.log("Cleaned up and disconnected.");
  }
}

run().catch((error) => {
  console.error("Test failed:", error.message);
  process.exit(1);
});
