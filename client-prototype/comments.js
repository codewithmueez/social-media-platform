// ========== CampusBuzz: comments with jQuery + localStorage (Day 9) ==========

const COMMENTS_KEY = "campusbuzz-comments";

const $commentForm = $("#commentForm");
const $commentAuthor = $("#commentAuthor");
const $commentText = $("#commentText");
const $commentList = $("#commentList");
const $commentCount = $("#commentCount");

// --- Storage (try/catch because storage and JSON.parse can fail) ---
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

// --- Error helpers ---
function setError($input, message) {
  $input.addClass("is-invalid");
  $input.next(".invalid-feedback").text(message);
}

function clearError($input) {
  $input.removeClass("is-invalid");
  $input.next(".invalid-feedback").text("");
}

// --- Rendering: jQuery .text() only, never .html() for user text ---
function createCommentItem(comment) {
  const $item = $("<li>").addClass("list-group-item");

  const $header = $("<div>").addClass(
    "d-flex justify-content-between align-items-center",
  );
  $("<strong>").text(comment.author).appendTo($header);
  $("<small>")
    .addClass("text-body-secondary")
    .text(comment.date)
    .appendTo($header);

  const $text = $("<p>").addClass("mb-0 mt-1").text(comment.text);

  return $item.append($header, $text);
}

function renderComments() {
  $commentList.empty();
  $commentCount.text(`(${comments.length})`);

  if (comments.length === 0) {
    $("<li>")
      .addClass("list-group-item text-body-secondary")
      .text("No comments yet. Be the first to say something!")
      .appendTo($commentList);
    return;
  }

  comments.forEach((comment) => {
    $commentList.append(createCommentItem(comment));
  });
}

// --- Form submit ---
$commentForm.on("submit", function (event) {
  event.preventDefault();

  try {
    clearError($commentAuthor);
    clearError($commentText);

    const author = $commentAuthor.val().trim();
    const text = $commentText.val().trim();
    let isValid = true;

    if (author.length < 2) {
      setError($commentAuthor, "Name must be at least 2 characters.");
      isValid = false;
    }

    if (text.length < 3 || text.length > 300) {
      setError($commentText, "Comment must be between 3 and 300 characters.");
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

    // The newest comment is the first <li>: slide it in
    $commentList.children().first().hide().slideDown(200);

    $commentForm[0].reset(); // [0] gives the plain DOM form, which has reset()
  } catch (error) {
    console.error("Comment form error:", error);
  }
});

// Clear errors while typing
$commentAuthor.on("input", () => clearError($commentAuthor));
$commentText.on("input", () => clearError($commentText));

// Show saved comments on page load
renderComments();
