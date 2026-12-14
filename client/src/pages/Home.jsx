import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import PostCard from "../components/PostCard";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../utils/api";
import { makeExcerpt } from "../utils/format";
import { toggleLikeLocally } from "../utils/likes";

function Home() {
  const { user, token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Messages
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [actionError, setActionError] = useState("");

  // Delete dialog
  const [postToDelete, setPostToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Clear the router state so the notice doesn't come back after a refresh
  useEffect(() => {
    if (location.state?.notice) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  // Fetch when the page opens, and again whenever reloadKey changes
  useEffect(() => {
    let ignore = false;

    async function loadPosts() {
      try {
        const data = await apiRequest("/api/posts", { token });
        if (!ignore) setPosts(data);
      } catch (err) {
        if (ignore) return;

        if (err.status === 401) {
          logout();
          return;
        }
        setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPosts();

    return () => {
      ignore = true;
    };
  }, [token, logout, reloadKey]);

  function handleReload() {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  }

  // Optimistic like: change the screen first, ask the server, undo on failure
  async function handleToggleLike(post) {
    const previousLikes = post.likes;
    setActionError("");

    setPosts((previous) =>
      previous.map((item) =>
        item._id === post._id
          ? { ...item, likes: toggleLikeLocally(item.likes, user.id) }
          : item,
      ),
    );

    try {
      await apiRequest(`/api/posts/${post._id}/like`, { method: "POST", token });
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }

      // Roll back to what it was before the click
      setPosts((previous) =>
        previous.map((item) =>
          item._id === post._id ? { ...item, likes: previousLikes } : item,
        ),
      );
      setActionError("Could not update your like. Please try again.");
    }
  }

  function openDelete(post) {
    setDeleteError("");
    setPostToDelete(post);
  }

  function cancelDelete() {
    if (deleting) return;
    setPostToDelete(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");

    try {
      await apiRequest(`/api/posts/${postToDelete._id}`, { method: "DELETE", token });

      // Update the feed without refetching: drop the deleted post from state
      setPosts((previous) => previous.filter((post) => post._id !== postToDelete._id));
      setNotice("Post deleted.");
      setPostToDelete(null);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  // Derived data: computed from posts and search, never stored in its own state
  const visiblePosts = useMemo(() => {
    const text = search.trim().toLowerCase();
    if (!text) return posts;

    return posts.filter(
      (post) =>
        post.caption.toLowerCase().includes(text) ||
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

      {notice && (
        <div className="alert alert-success alert-dismissible" role="alert">
          {notice}
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => setNotice("")}
          ></button>
        </div>
      )}

      {actionError && (
        <div className="alert alert-danger alert-dismissible" role="alert">
          {actionError}
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => setActionError("")}
          ></button>
        </div>
      )}

      <input
        type="search"
        className="form-control mb-4"
        placeholder="Search posts or people"
        aria-label="Search posts or people"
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
            Create a post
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
              <PostCard
                post={post}
                currentUserId={user.id}
                onDelete={openDelete}
                onToggleLike={handleToggleLike}
              />
            </div>
          ))}
        </div>
      )}

      {postToDelete && (
        <ConfirmModal
          title="Delete this post?"
          message={
            postToDelete.caption
              ? `"${makeExcerpt(postToDelete.caption, 60)}" and its comments will be permanently deleted.`
              : "This post and its comments will be permanently deleted."
          }
          confirmLabel="Delete"
          busy={deleting}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}
    </section>
  );
}

export default Home;