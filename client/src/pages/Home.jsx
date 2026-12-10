import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PostCard from "../components/PostCard";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../utils/api";

function Home() {
  const { user, token, logout } = useAuth();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Fetch when the page opens, and again whenever reloadKey changes
  useEffect(() => {
    let ignore = false; // set to true if the page closes before the answer arrives

    async function loadPosts() {
      try {
        const data = await apiRequest("/api/posts", { token });
        if (!ignore) setPosts(data);
      } catch (err) {
        if (ignore) return;

        if (err.status === 401) {
          logout(); // token expired or invalid: ProtectedRoute sends you to /login
          return;
        }
        setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPosts();

    return () => {
      ignore = true; // cleanup
    };
  }, [token, logout, reloadKey]);

  function handleReload() {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  }

  // Derived data: computed from posts and search, never stored in its own state
  const visiblePosts = useMemo(() => {
    const text = search.trim().toLowerCase();
    if (!text) return posts;

    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(text) ||
        post.author?.name.toLowerCase().includes(text) ||
        post.author?.username.toLowerCase().includes(text),
    );
  }, [posts, search]);

  return (
    <section>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Welcome back, {user.name.split(" ")[0]}</h1>
          <p className="text-body-secondary mb-0">See what is happening on campus.</p>
        </div>
        <Link to="/create-post" className="btn btn-primary">
          Create post
        </Link>
      </div>

      <input
        type="search"
        className="form-control mb-4"
        placeholder="Search by title or author"
        aria-label="Search posts"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {!loading && error && (
        <div
          className="alert alert-danger d-flex justify-content-between align-items-center"
          role="alert"
        >
          <span>{error}</span>
          <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleReload}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="text-center py-5">
          <h2 className="h5">No posts yet</h2>
          <p className="text-body-secondary">Be the first to share something with campus.</p>
          <Link to="/create-post" className="btn btn-primary">
            Write a post
          </Link>
        </div>
      )}

      {!loading && !error && posts.length > 0 && visiblePosts.length === 0 && (
        <p className="text-body-secondary">No posts match your search.</p>
      )}

      {!loading && !error && visiblePosts.length > 0 && (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {visiblePosts.map((post) => (
            <div className="col" key={post._id}>
              <PostCard post={post} currentUserId={user.id} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Home;