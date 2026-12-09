// ========== CampusBuzz server (Day 13: auth) ==========
require("dotenv").config(); // load .env FIRST

const express = require("express");
const cors = require("cors");
const protect = require("./middleware/auth");
const usersRouter = require("./routes/users");
const path = require("path");
const commentsRouter = require("./routes/comments");

const connectDB = require("./config/db");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const authRouter = require("./routes/auth");
const postsRouter = require("./routes/posts");

const app = express(); // app is created HERE
const PORT = process.env.PORT || 5000;

// ----- Middleware (order matters: top to bottom) -----
app.use(cors());
app.use(express.json());
app.use(logger);
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // serves images
app.use("/api/auth", authRouter);
app.use("/api/users", protect, usersRouter);
app.use("/api/posts", protect, postsRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", protect, usersRouter);
app.use("/api/posts", protect, postsRouter);
app.use("/api/comments", protect, commentsRouter);

// ----- Routes -----
app.get("/", (req, res) => {
  res.send("Welcome to the CampusBuzz API!");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "CampusBuzz", time: new Date().toISOString() });
});

// Deliberately throws, so you can see the error middleware work
app.get("/api/error-test", () => {
  throw new Error("This is a test error");
});

app.use("/api/auth", authRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", protect, usersRouter); // protect runs first
app.use("/api/posts", postsRouter);
app.use("/api/posts", postsRouter);

// ----- 404 for anything that didn't match above -----
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ----- Error handler (must be last) -----
app.use(errorHandler);

async function start() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing. Add it to server/.env");
    }
    await connectDB();
    app.listen(PORT, () => {
      console.log(`CampusBuzz server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
