// ========== CampusBuzz: live data from a public API (Day 9) ==========

const API_URL = "https://jsonplaceholder.typicode.com/posts?_limit=6";
const USERS_URL = "https://jsonplaceholder.typicode.com/users";

// --- 1. fetch + async/await: get the posts ---
async function fetchApiPosts() {
  const response = await fetch(API_URL);

  // fetch does NOT throw on 404 or 500, so we check ourselves
  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}`);
  }

  return await response.json(); // parse the JSON text into an array
}

// --- 2. jQuery $.getJSON: get the users, to turn userId into a real name ---
async function fetchUserNames() {
  try {
    const users = await $.getJSON(USERS_URL);
    const names = {};
    users.forEach((user) => {
      names[user.id] = user.name;
    });
    return names;
  } catch (error) {
    // Names are a bonus. If this fails, posts still show with "User 1" etc.
    console.error("Could not load users:", error);
    return {};
  }
}

// --- 3. Build one card (jQuery elements + .text(): API data is not ours) ---
function createApiCard(post, authorName) {
  const $col = $("<div>").addClass("col");
  const $card = $("<article>").addClass("card post-card h-100").appendTo($col);

  $("<img>")
    .addClass("card-img-top")
    .attr({
      src: `https://picsum.photos/seed/api${post.id}/400/250`,
      alt: `Cover image for ${post.title}`,
    })
    .appendTo($card);

  const $body = $("<div>").addClass("card-body").appendTo($card);

  $("<h3>").addClass("card-title h5").text(post.title).appendTo($body);
  $("<p>")
    .addClass("small text-body-secondary mb-2")
    .text(`By ${authorName}`)
    .appendTo($body);
  $("<p>").addClass("card-text").text(post.body).appendTo($body);

  return $col;
}

// --- 4. Loading, error and success states ---
async function loadApiPosts() {
  const $loading = $("#apiLoading");
  const $error = $("#apiError");
  const $grid = $("#apiGrid");
  const $reload = $("#reloadApiBtn");

  // Loading state
  $loading.removeClass("d-none");
  $error.addClass("d-none").text("");
  $grid.empty();
  $reload.prop("disabled", true); // stops double-clicks creating duplicate cards

  try {
    // Run both requests at the same time
    const [apiPosts, names] = await Promise.all([
      fetchApiPosts(),
      fetchUserNames(),
    ]);

    // Success state
    apiPosts.forEach((post) => {
      const authorName = names[post.userId] || `User ${post.userId}`;
      createApiCard(post, authorName).hide().appendTo($grid).fadeIn(400);
    });
  } catch (error) {
    // Error state
    console.error("Could not load posts:", error);
    $error
      .text("Could not load posts. Check your connection and try again.")
      .removeClass("d-none");
  } finally {
    // Runs on success AND on failure
    $loading.addClass("d-none");
    $reload.prop("disabled", false);
  }
}

$("#reloadApiBtn").on("click", loadApiPosts);

loadApiPosts(); // first load
