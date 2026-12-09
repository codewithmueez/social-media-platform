// ========== CampusBuzz: first web server (Day 10) ==========
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5000;

// Sample data (Day 12 replaces this with MongoDB)
const posts = [
  { id: 1, title: "Best Study Spots on Campus", author: "Ali Khan", likes: 12 },
  {
    id: 2,
    title: "Surviving Your First Semester",
    author: "Sara Ahmed",
    likes: 27,
  },
  {
    id: 3,
    title: "Society Recruitment Week: What to Join",
    author: "Usman Raza",
    likes: 9,
  },
];

// Small helpers so each route stays short
function sendText(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  // Logger: one line per request, in the terminal
  console.log(`${new Date().toISOString()}  ${req.method}  ${req.url}`);

  // Only GET is supported on Day 10
  if (req.method !== "GET") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  // Routing: decide what to send by looking at the URL
  if (req.url === "/") {
    return sendText(res, 200, "Welcome to the CampusBuzz server!");
  }

  if (req.url === "/api/health") {
    return sendJson(res, 200, {
      status: "ok",
      app: "CampusBuzz",
      time: new Date().toISOString(),
    });
  }

  if (req.url === "/api/posts") {
    return sendJson(res, 200, posts);
  }

  // /api/posts/2  ->  one post
  if (req.url.startsWith("/api/posts/")) {
    const id = Number(req.url.split("/")[3]);
    const post = posts.find((item) => item.id === id);

    if (!post) {
      return sendJson(res, 404, { error: "Post not found" });
    }
    return sendJson(res, 200, post);
  }

  // /about  ->  serve a real file from disk with fs + path
  if (req.url === "/about") {
    const filePath = path.join(__dirname, "about.html");

    fs.readFile(filePath, "utf8", (error, html) => {
      if (error) {
        console.error("Could not read about.html:", error.message);
        return sendText(res, 500, "Server error");
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    });
    return;
  }

  // Anything else
  sendJson(res, 404, { error: "Route not found" });
});

server.listen(PORT, () => {
  console.log(`CampusBuzz server running at http://localhost:${PORT}`);
});
