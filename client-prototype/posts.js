// ========== CampusBuzz: render posts from data (Day 7) ==========

// 1. The data: an array of post objects
const posts = [
  {
    id: 1,
    title: "Best Study Spots on Campus",
    author: "Ali Khan",
    date: "24 Nov 2026",
    excerpt:
      "From the quiet library corner to the sunny courtyard, here are the places where I actually get work done.",
    image: "https://picsum.photos/seed/post1/400/250",
    likes: 12,
  },
  {
    id: 2,
    title: "Surviving Your First Semester",
    author: "Sara Ahmed",
    date: "25 Nov 2026",
    excerpt:
      "Simple habits that helped me manage deadlines, make friends and still get enough sleep in my first term.",
    image: "https://picsum.photos/seed/post2/400/250",
    likes: 27,
  },
  {
    id: 3,
    title: "Society Recruitment Week: What to Join",
    author: "Usman Raza",
    date: "26 Nov 2026",
    excerpt:
      "A quick guide to the societies worth your time, and how to choose without overloading your schedule.",
    image: "https://picsum.photos/seed/post3/400/250",
    likes: 9,
  },
  {
    id: 4,
    title: "Cheap Eats Near the Main Gate",
    author: "Ayesha Malik",
    date: "27 Nov 2026",
    excerpt:
      "Five places within walking distance where a student budget still gets you a proper meal.",
    image: "https://picsum.photos/seed/post4/400/250",
    likes: 41,
  },
  {
    id: 5,
    title: "How I Prepare for Exams in One Week",
    author: "Ali Khan",
    date: "28 Nov 2026",
    excerpt:
      "A simple revision plan that breaks every subject into small daily targets instead of last-night panic.",
    image: "https://picsum.photos/seed/post5/400/250",
    likes: 33,
  },
  {
    id: 6,
    title: "Starting a Coding Club on Campus",
    author: "Bilal Hussain",
    date: "29 Nov 2026",
    excerpt:
      "What we learned from organising our first meetup, finding a room and getting 30 students to show up.",
    image: "https://picsum.photos/seed/post6/400/250",
    likes: 18,
  },
];

// 2. Build the HTML for ONE card
function createPostCard(post) {
  return `
    <div class="col">
      <article class="card post-card h-100">
        <img
          src="${post.image}"
          class="card-img-top"
          alt="Cover image for ${post.title}"
        />
        <div class="card-body d-flex flex-column">
          <h3 class="card-title h5">${post.title}</h3>
          <p class="small text-body-secondary mb-2">
            By ${post.author} | ${post.date}
          </p>
          <p class="card-text">${post.excerpt}</p>
                    <button
            type="button"
            class="btn btn-outline-primary like-btn mt-auto align-self-start"
            data-id="${post.id}"
          >
            Like (${post.likes})
          </button>
        </div>
      </article>
    </div>
  `;
}

// 3. Render a whole list of posts into the page
function renderPosts(list) {
  const grid = document.getElementById("postGrid");
  const noResults = document.getElementById("noResults");

  grid.innerHTML = list.map(createPostCard).join("");

  // Show the message only when the list is empty
  noResults.classList.toggle("d-none", list.length > 0);
}

// 4. Filter by title or author, ignoring upper/lower case
function filterPosts(query) {
  const text = query.trim().toLowerCase();

  if (text === "") {
    return posts;
  }

  return posts.filter(
    (post) =>
      post.title.toLowerCase().includes(text) ||
      post.author.toLowerCase().includes(text),
  );
}

// 5. Connect the search box and show everything on first load
const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", () => {
  renderPosts(filterPosts(searchInput.value));
});

renderPosts(posts);
// 6. Like button with jQuery: ONE delegated listener on the grid,
// because the cards are re-created every time we render
$("#postGrid").on("click", ".like-btn", function () {
  const $button = $(this); // the Like button that was clicked
  const id = Number($button.data("id"));
  const post = posts.find((item) => item.id === id);
  if (!post) return;

  post.likes += 1;
  $button.text(`Like (${post.likes})`);

  // Small pulse. We animate opacity, not fadeOut, because fadeOut would
  // remove the button from the layout and make the card jump.
  $button.animate({ opacity: 0.4 }, 100).animate({ opacity: 1 }, 100);
});
