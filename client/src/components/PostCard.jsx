import { Link } from "react-router-dom";
import LikeButton from "./LikeButton";
import { API_URL } from "../utils/api";
import { formatDate, makeExcerpt } from "../utils/format";

// Props: post, currentUserId (string), onDelete(post), onToggleLike(post)
function PostCard({ post, currentUserId, onDelete, onToggleLike }) {
  const { title, content, image, author, likes, commentsCount, createdAt } = post;

  const authorName = author?.name || "Unknown author";
  const authorUsername = author?.username || "unknown";
  const likedByMe = likes.includes(currentUserId);
  const isOwner = Boolean(author?._id) && author._id === currentUserId;

  return (
    <article className="card post-card h-100">
      {image && (
        <Link to={`/posts/${post._id}`}>
          <img
            src={`${API_URL}${image}`}
            className="card-img-top"
            alt={`Cover image for ${title}`}
          />
        </Link>
      )}

      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="avatar" aria-hidden="true">
            {authorName.charAt(0).toUpperCase()}
          </span>
          <div className="lh-sm">
            <div className="fw-semibold">
              {author?._id ? (
                <Link to={`/profile/${author._id}`} className="text-reset text-decoration-none">
                  {authorName}
                </Link>
              ) : (
                authorName
              )}
            </div>
            <div className="small text-body-secondary">
              @{authorUsername} · {formatDate(createdAt)}
            </div>
          </div>
        </div>

        <h2 className="card-title h5">
          <Link to={`/posts/${post._id}`} className="text-reset text-decoration-none">
            {title}
          </Link>
        </h2>
        <p className="card-text">{makeExcerpt(content)}</p>

        <div className="mt-auto d-flex flex-wrap align-items-center gap-3 small">
          <LikeButton
            liked={likedByMe}
            count={likes.length}
            onToggle={() => onToggleLike(post)}
          />

          <Link to={`/posts/${post._id}`} className="text-body-secondary text-decoration-none">
            {commentsCount} {commentsCount === 1 ? "comment" : "comments"}
          </Link>

          {/* Only the author sees these (the server checks too) */}
          {isOwner && (
            <div className="ms-auto d-flex gap-2">
              <Link to={`/posts/${post._id}/edit`} className="btn btn-outline-primary btn-sm">
                Edit
              </Link>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => onDelete(post)}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default PostCard;