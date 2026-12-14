// Demo data: node seed.js
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const User = require("./models/User");
const Post = require("./models/Post");
const Comment = require("./models/Comment");

const DEMO_DOMAIN = "@demo.campusbuzz.test";
const DEMO_PASSWORD = "Demo12345";

const demoUsers = [
  {
    name: "Ali Khan",
    username: "alikhan",
    bio: "CS student. I write about study tips and campus life.",
  },
  {
    name: "Sara Ahmed",
    username: "saraahmed",
    bio: "Second year. Coffee, deadlines and society events.",
  },
  {
    name: "Usman Raza",
    username: "usmanraza",
    bio: "Engineering student and part-time photographer.",
  },
];

const demoPosts = [
  {
    author: 0,
    seed: "library",
    caption:
      "Found the best quiet corner in the library. Power sockets, good light and zero noise. Study spot unlocked.",
  },
  {
    author: 1,
    seed: "sunrise",
    caption:
      "First week survival tip: plan Sunday evenings. Ten minutes of planning saves a whole week of panic.",
  },
  {
    author: 2,
    seed: "campus",
    caption:
      "Society recruitment week is on. Start with one that matches your degree and one that has nothing to do with it.",
  },
  {
    author: 0,
    seed: "notes",
    caption:
      "Exam week plan: past papers first, textbook second. It works better than it sounds.",
  },
  {
    author: 1,
    seed: "coffee",
    caption:
      "Cheap eats near the main gate, tested during finals week so you do not have to.",
  },
  {
    author: 2,
    seed: "meetup",
    caption:
      "Our first coding club meetup had thirty students on a Friday afternoon. Next week: build a small website together.",
  },
];

async function removeOldDemoData() {
  const old = await User.find({
    email: { $regex: `${DEMO_DOMAIN.replace(".", "\\.")}$` },
  }).select("_id");
  const ids = old.map((user) => user._id);
  if (ids.length === 0) return;

  const oldPosts = await Post.find({ author: { $in: ids } }).select("_id");
  await Comment.deleteMany({
    $or: [
      { author: { $in: ids } },
      { post: { $in: oldPosts.map((p) => p._id) } },
    ],
  });
  await Post.deleteMany({ author: { $in: ids } });
  await User.deleteMany({ _id: { $in: ids } });
}

async function run() {
  await connectDB();

  try {
    await removeOldDemoData();

    const hashed = await bcrypt.hash(DEMO_PASSWORD, 10);
    const users = await User.insertMany(
      demoUsers.map((u) => ({
        ...u,
        email: `${u.username}${DEMO_DOMAIN}`,
        password: hashed,
      })),
    );

    const posts = [];
    for (const item of demoPosts) {
      // Everyone except the author may like the post
      const likers = users.filter(
        (_, index) => index !== item.author && Math.random() > 0.3,
      );
      posts.push(
        await Post.create({
          caption: item.caption,
          media: `https://picsum.photos/seed/${item.seed}/800/600`,
          mediaType: "image",
          author: users[item.author]._id,
          likes: likers.map((user) => user._id),
        }),
      );
    }

    await Comment.create([
      {
        text: "This is so useful, thank you!",
        post: posts[0]._id,
        author: users[1]._id,
      },
      {
        text: "The courtyard one is my favourite too.",
        post: posts[0]._id,
        author: users[2]._id,
      },
      {
        text: "Needed this before my first exam period.",
        post: posts[1]._id,
        author: users[0]._id,
      },
      {
        text: "Joined two societies thanks to this.",
        post: posts[2]._id,
        author: users[1]._id,
      },
    ]);

    console.log("Demo data created.");
    console.log(`Log in with  alikhan${DEMO_DOMAIN}  /  ${DEMO_PASSWORD}`);
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
