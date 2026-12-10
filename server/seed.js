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
    title: "Best Study Spots on Campus",
    content:
      "From the quiet library corner to the sunny courtyard, here are the places where I actually get work done, ranked by noise level, power sockets and how good the coffee is nearby.",
  },
  {
    author: 1,
    title: "Surviving Your First Semester",
    content:
      "Simple habits that helped me manage deadlines, make friends and still get enough sleep in my first term. None of them need special apps, just a bit of planning on Sunday evenings.",
  },
  {
    author: 2,
    title: "Society Recruitment Week: What to Join",
    content:
      "A quick guide to the societies worth your time, and how to choose without overloading your schedule. Start with one that matches your degree and one that has nothing to do with it.",
  },
  {
    author: 0,
    title: "How I Prepare for Exams in One Week",
    content:
      "A simple revision plan that breaks every subject into small daily targets instead of last-night panic. The trick is to start with past papers, not with the textbook.",
  },
  {
    author: 1,
    title: "Cheap Eats Near the Main Gate",
    content:
      "Five places within walking distance where a student budget still gets you a proper meal. I tested every one of them during finals week, so you do not have to.",
  },
  {
    author: 2,
    title: "Starting a Coding Club on Campus",
    content:
      "What we learned from organising our first meetup: finding a room, choosing a topic people actually want, and getting thirty students to show up on a Friday afternoon.",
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
          title: item.title,
          content: item.content,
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
