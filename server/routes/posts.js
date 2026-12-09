const express = require("express");
const posts = require("../data/posts");

const router = express.Router();

let nextId = posts.length + 1;

// Small helper: check the body of POST and PUT requests
function validatePost(body) {
  const { title, content } = body || {};
  const errors = [];

  if (typeof title !== "string" || title.trim().length < 3) {
    errors.push("Title must be at least 3 characters.");
  }
  if (typeof content !== "string" || content.trim().length < 10) {
    errors.push("Content must be at least 10 characters.");
  }
  return errors;
}

// GET /api/posts            (optional: ?search=ali)
router.get("/", (req, res) => {
  const search = (req.query.search || "").toLowerCase();

  if (!search) {
    return res.json(posts);
  }

  const results = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(search) ||
      post.author.toLowerCase().includes(search),
  );
  res.json(results);
});

// GET /api/posts/:id
router.get("/:id", (req, res) => {
  const post = posts.find((item) => item.id === Number(req.params.id));

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }
  res.json(post);
});

// POST /api/posts
router.post("/", (req, res) => {
  const errors = validatePost(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const post = {
    id: nextId++,
    title: req.body.title.trim(),
    content: req.body.content.trim(),
    author: (req.body.author || "Anonymous").trim(),
    likes: 0,
  };

  posts.unshift(post);
  res.status(201).json(post); // 201 = Created
});

// PUT /api/posts/:id
router.put("/:id", (req, res) => {
  const post = posts.find((item) => item.id === Number(req.params.id));

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const errors = validatePost(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  post.title = req.body.title.trim();
  post.content = req.body.content.trim();
  res.json(post);
});

// DELETE /api/posts/:id
router.delete("/:id", (req, res) => {
  const index = posts.findIndex((item) => item.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  posts.splice(index, 1);
  res.json({ message: "Post deleted" });
});

module.exports = router;
