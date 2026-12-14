import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import LikeButton from "../components/LikeButton";
import { useAuth } from "../hooks/useAuth";
import { apiRequest, mediaUrl } from "../utils/api";
import { formatDate } from "../utils/format";
import { toggleLikeLocally } from "../utils/likes";

function PostDetails() {
  const { id } = useParams(); // the :id from /posts/:id
  const { user, token, logout } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  // Comment form
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [posting, setPosting] = useState(false);

  // Comment delete dialog
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [deletingComment, setDeletingComment] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Load the post and its comments together
  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [postData, commentData] = await Promise.all([
          apiRequest(`/api/posts/${id}`, { token }),
          apiRequest(`/api/posts/${id}/comments`, { token }),
        ]);

        if (!ignore) {
          setPost(postData);
          setComments(commentData);
        }
      } catch (err) {
        if (ignore) return;

        if (err.status === 401) {
          logout();
          return;
        }
        // 400 = malformed id, 404 = no such post
        setError(
          err.status === 400 || err.status === 404 ? "This post does not exist." : err.message,
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [id, token, logout]);

  // Optimistic like (same idea as the feed)
  async function handleToggleLike() {
    const previousLikes = post.likes;
    setActionError("");

    setPost((previous) => ({
      ...previous,
      likes: toggleLikeLocally(previous.likes, user.id),
    }));

    try {
      await apiRequest(`/api/posts/${id}/like`, { method: "POST", token });
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setPost((previous) => ({ ...previous, likes: previousLikes }));
      setActionError("Could not update your like. Please try again.");
    }
  }

  async function handleAddComment(event) {
    event.preventDefault();

    const text = commentText.trim();
    if (text.length < 1 || text.length > 300) {
      setCommentError("Comment must be 1 to 300 characters.");
      return;
    }

    setPosting(true);
    setCommentError("");

    try {
      const created = await apiRequest(`/api/posts/${id}/comments`, {
        method: "POST",
        body: { text },
        token,
      });

      setComments((previous) => [created, ...previous]); // newest first
      setCommentText("");
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setCommentError(err.message);
    } finally {
      setPosting(false);
    }
  }

  function cancelDeleteComment() {
    if (deletingComment) return;
    setCommentToDelete(null);
    setDeleteError("");
  }

  async function confirmDeleteComment() {
    setDeletingComment(true);
    setDeleteError("");

    try {
      await apiRequest(`/api/comments/${commentToDelete._id}`, { method: "DELETE", token });

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentToDelete._id),
      );
      setCommentToDelete(null);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setDeleteError(err.message);
    } finally {
      setDeletingComment(false);
    }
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

  const authorName = post.author?.name || "Unknown author";
  const isOwner = post.author?._id === user.id;

  return (
    <article className="mx-auto" style={{ maxWidth: "760px" }}>
      <Link to="/" className="text-decoration-none">
        &larr; Back to the feed
      </Link>

      <h1 className="visually-hidden">Post by {authorName}</h1>

      <div className="d-flex flex-wrap align-items-center gap-3 my-4">
        <div className="d-flex align-items-center gap-2">
          <span className="avatar" aria-hidden="true">
            {authorName.charAt(0).toUpperCase()}
          </span>
          <div className="lh-sm">
            <div className="fw-semibold">
              {post.author?._id ? (
                <Link
                  to={`/profile/${post.author._id}`}
                  className="text-reset text-decoration-none"
                >
                  {authorName}
                </Link>
              ) : (
                authorName
              )}
            </div>
            <div className="small text-body-secondary">
              @{post.author?.username || "unknown"} · {formatDate(post.createdAt)}
            </div>
          </div>
        </div>

        <div className="ms-auto d-flex align-items-center gap-2">
          <LikeButton
            liked={post.likes.includes(user.id)}
            count={post.likes.length}
            onToggle={handleToggleLike}
          />
          {isOwner && (
            <Link to={`/posts/${post._id}/edit`} className="btn btn-outline-primary btn-sm">
              Edit
            </Link>
          )}
        </div>
      </div>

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

      {post.media && post.mediaType === "video" && (
        <video
          className="post-media-full mb-4"
          src={mediaUrl(post.media)}
          controls
          preload="metadata"
          playsInline
        />
      )}
      {post.media && post.mediaType !== "video" && (
        <img
          className="post-media-full mb-4"
          src={mediaUrl(post.media)}
          alt={`Photo by ${authorName}`}
        />
      )}

      {/* React escapes this text, so it is safe to show user content */}
      {post.caption && <div className="post-content mb-5">{post.caption}</div>}

      <hr />

      <section aria-labelledby="comments-heading" className="mt-4">
        <h2 id="comments-heading" className="h4 mb-3">
          Comments ({comments.length})
        </h2>

        <form onSubmit={handleAddComment} noValidate className="mb-4">
          <label htmlFor="comment" className="form-label visually-hidden">
            Write a comment
          </label>
          <textarea
            id="comment"
            rows="3"
            className={`form-control${commentError ? " is-invalid" : ""}`}
            placeholder="Write a comment..."
            value={commentText}
            onChange={(event) => {
              setCommentText(event.target.value);
              setCommentError("");
            }}
          ></textarea>
          <div className="invalid-feedback">{commentError}</div>

          <div className="d-flex justify-content-between align-items-center mt-2">
            <span className="small text-body-secondary">{commentText.length}/300</span>
            <button type="submit" className="btn btn-primary" disabled={posting}>
              {posting ? "Posting..." : "Post comment"}
            </button>
          </div>
        </form>

        {comments.length === 0 ? (
          <p className="text-body-secondary">No comments yet. Be the first to say something!</p>
        ) : (
          <ul className="list-unstyled mb-0">
            {comments.map((comment) => {
              const name = comment.author?.name || "Unknown author";
              const ownsComment = comment.author?._id === user.id;

              return (
                <li key={comment._id} className="d-flex gap-3 py-3 border-bottom">
                  <span className="avatar" aria-hidden="true">
                    {name.charAt(0).toUpperCase()}
                  </span>
                  <div className="flex-grow-1">
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <span className="fw-semibold">{name}</span>
                      <span className="small text-body-secondary">
                        @{comment.author?.username || "unknown"} · {formatDate(comment.createdAt)}
                      </span>
                      {ownsComment && (
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm ms-auto"
                          onClick={() => {
                            setDeleteError("");
                            setCommentToDelete(comment);
                          }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="mb-0 mt-1 post-content">{comment.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {commentToDelete && (
        <ConfirmModal
          title="Delete this comment?"
          message="This comment will be permanently deleted."
          confirmLabel="Delete"
          busy={deletingComment}
          error={deleteError}
          onConfirm={confirmDeleteComment}
          onCancel={cancelDeleteComment}
        />
      )}
    </article>
  );
}

export default PostDetails;