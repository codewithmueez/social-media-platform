// Converts old title/content/image posts to caption/media: node migratePosts.js
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Post = require("./models/Post");

async function run() {
  await connectDB();

  try {
    const result = await Post.collection.updateMany(
      { caption: { $exists: false } }, // only posts that are still in the old format
      [
        {
          $set: {
            caption: {
              $substrCP: [
                {
                  $trim: {
                    input: {
                      $concat: [
                        { $ifNull: ["$title", ""] },
                        "\n\n",
                        { $ifNull: ["$content", ""] },
                      ],
                    },
                  },
                },
                0,
                2000,
              ],
            },
            media: { $ifNull: ["$image", ""] },
            mediaType: {
              $cond: [
                { $gt: [{ $strLenCP: { $ifNull: ["$image", ""] } }, 0] },
                "image",
                "",
              ],
            },
          },
        },
        { $unset: ["title", "content", "image"] },
      ],
    );

    console.log(`Converted ${result.modifiedCount} post(s).`);
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exit(1);
});
