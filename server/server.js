// ========== CampusBuzz server ==========
require("dotenv").config(); // load .env FIRST

const path = require("path");
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const protect = require("./middleware/auth");
const authRouter = require("./routes/auth");
const usersRouter = require("./routes/users");
const postsRouter = require("./routes/posts");
const commentsRouter = require("./routes/comments");

const app = express();
const PORT = process.env.PORT || 5000;

// CLIENT_URL can list several addresses separated by commas
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// ----- Middleware (order matters: top to bottom) -----
app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(logger);

// ----- Routes -----
app.get("/", (req, res) => {
  res.send("Welcome to the CampusBuzz API!");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "CampusBuzz", time: new Date().toISOString() });
});

app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // serves images
app.use("/api/auth", authRouter);
app.use("/api/users", protect, usersRouter);
app.use("/api/posts", protect, postsRouter);
app.use("/api/comments", protect, commentsRouter);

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
