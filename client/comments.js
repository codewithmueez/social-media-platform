// ========== CampusBuzz: comments with localStorage (Day 8) ==========

const COMMENTS_KEY = "campusbuzz-comments";

const commentForm = document.getElementById("commentForm");
const commentAuthor = document.getElementById("commentAuthor");
const commentText = document.getElementById("commentText");
const commentList = document.getElementById("commentList");
const commentCount = document.getElementById("commentCount");

// --- Storage (wrapped in try/catch because storage and JSON.parse can fail) ---
function loadComments() {
  try {
    const raw = localStorage.getItem(COMMENTS_KEY);
    const saved = raw ? JSON.parse(raw) : [];
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not load comments:", error);
    return [];
  }
}

let comments = loadComments();

function saveComments() {
  try {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  } catch (error) {
    console.error("Could not save comments:", error);
  }
}

// --- Error helpers (same idea as register.js) ---
function setError(input, message) {
  input.classList.add("is-invalid");
  input.nextElementSibling.textContent = message;
}

function clearError(input) {
  input.classList.remove("is-invalid");
  input.nextElementSibling.textContent = "";
}

// --- Rendering: createElement + textContent only (never innerHTML for user text) ---
function createCommentItem(comment) {
  const item = document.createElement("li");
  item.className = "list-group-item";

  const header = document.createElement("div");
  header.className = "d-flex justify-content-between align-items-center";

  const author = document.createElement("strong");
  author.textContent = comment.author;

  const date = document.createElement("small");
  date.className = "text-body-secondary";
  date.textContent = comment.date;

  header.append(author, date);

  const text = document.createElement("p");
  text.className = "mb-0 mt-1";
  text.textContent = comment.text;

  item.append(header, text);
  return item;
}

function renderComments() {
  commentList.textContent = ""; // clear the list safely
  commentCount.textContent = `(${comments.length})`;

  if (comments.length === 0) {
    const empty = document.createElement("li");
    empty.className = "list-group-item text-body-secondary";
    empty.textContent = "No comments yet. Be the first to say something!";
    commentList.appendChild(empty);
    return;
  }

  comments.forEach((comment) => {
    commentList.appendChild(createCommentItem(comment));
  });
}

// --- Form submit ---
commentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    clearError(commentAuthor);
    clearError(commentText);

    const author = commentAuthor.value.trim();
    const text = commentText.value.trim();
    let isValid = true;

    if (author.length < 2) {
      setError(commentAuthor, "Name must be at least 2 characters.");
      isValid = false;
    }

    if (text.length < 3 || text.length > 300) {
      setError(commentText, "Comment must be between 3 and 300 characters.");
      isValid = false;
    }

    if (!isValid) return;

    const date = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    comments.unshift({ author, text, date }); // newest first
    saveComments();
    renderComments();
    commentForm.reset();
  } catch (error) {
    console.error("Comment form error:", error);
  }
});

// Clear errors while typing
commentAuthor.addEventListener("input", () => clearError(commentAuthor));
commentText.addEventListener("input", () => clearError(commentText));

// Show saved comments on page load
renderComments();
