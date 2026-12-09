const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

// Create a signed token that stores the user's id
function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// Never send the password hash back to the client
function toUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    bio: user.bio,
    createdAt: user.createdAt,
  };
}

// Same rules as the Day 6 frontend validators. The server must re-check
// everything, because anyone can call the API without using our form.
function validateRegister({ name, username, email, password }) {
  const errors = [];

  if (typeof name !== "string" || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters.");
  }
  if (typeof username !== "string" || !/^\S{3,20}$/.test(username.trim())) {
    errors.push("Username must be 3 to 20 characters with no spaces.");
  }
  if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
    errors.push("Please enter a valid email address.");
  }
  // bcrypt only uses the first 72 bytes, so we cap the length
  if (
    typeof password !== "string" ||
    password.length < 6 ||
    password.length > 72
  ) {
    errors.push("Password must be 6 to 72 characters.");
  }

  return errors;
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const body = req.body || {};

    const errors = validateRegister(body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const name = body.name.trim();
    const username = body.username.trim().toLowerCase();
    const email = body.email.trim().toLowerCase();

    // Duplicate check (409 Conflict)
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      const field = existing.email === email ? "Email" : "Username";
      return res.status(409).json({ error: `${field} is already in use.` });
    }

    // Hash the password: only the hash is ever stored
    const hashedPassword = await bcrypt.hash(body.password, SALT_ROUNDS);

    const user = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      token: createToken(user._id),
      user: toUserResponse(user),
    });
  } catch (error) {
    // Two requests at the same moment can both pass the check above;
    // the database's unique index catches the second one.
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ error: "Email or username is already in use." });
    }
    next(error);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      email.trim() === "" ||
      password === ""
    ) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const isMatch = user
      ? await bcrypt.compare(password, user.password)
      : false;

    // Same message for "no such email" and "wrong password", so attackers
    // can't use the API to discover which emails are registered.
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    res.json({
      token: createToken(user._id),
      user: toUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
