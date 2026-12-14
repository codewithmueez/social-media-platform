import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PostForm from "../components/PostForm";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../utils/api";

function EditPost() {
  const { id } = useParams(); // the :id from /posts/:id/edit
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadPost() {
      try {
        const data = await apiRequest(`/api/posts/${id}`, { token });
        if (!ignore) setPost(data);
      } catch (err) {
        if (ignore) return;

        if (err.status === 401) {
          logout();
          return;
        }
        setError(
          err.status === 400 || err.status === 404 ? "This post does not exist." : err.message,
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPost();

    return () => {
      ignore = true;
    };
  }, [id, token, logout]);

  async function handleSubmit(formData) {
    try {
      await apiRequest(`/api/posts/${id}`, { method: "PUT", body: formData, token });
    } catch (err) {
      if (err.status === 401) logout();
      throw err;
    }

    navigate("/", { state: { notice: "Post updated." } });
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error} <Link to="/">Back to the feed</Link>
      </div>
    );
  }

  // The UI check is a convenience. The server enforces this too (403).
  if (post.author?._id !== user.id) {
    return (
      <div className="alert alert-warning" role="alert">
        You can only edit your own posts. <Link to="/">Back to the feed</Link>
      </div>
    );
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="card card-body p-4">
          <h1 className="h3 mb-1">Edit post</h1>
          <p className="text-body-secondary">Update your post.</p>

          <PostForm
            key={post._id}
            initialCaption={post.caption}
            currentMedia={post.media ? { path: post.media, type: post.mediaType } : null}
            submitLabel="Save changes"
            loadingLabel="Saving..."
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}

export default EditPost;