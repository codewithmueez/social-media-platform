// ========== CampusBuzz server (Day 11: Express) ==========
require("dotenv").config(); // load .env FIRST

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const postsRouter = require("./routes/posts");

const app = express();
const PORT = process.env.PORT || 5000;

// ----- Middleware (order matters: top to bottom) -----
app.use(cors()); // allow the browser frontend to call this API
app.use(express.json()); // parse JSON request bodies into req.body
app.use(logger); // log every request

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

app.use("/api/posts", postsRouter);

// ----- 404 for anything that didn't match above -----
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ----- Error handler (must be last) -----
app.use(errorHandler);

async function start() {
  try {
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
