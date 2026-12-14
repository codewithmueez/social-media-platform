import { Link } from "react-router-dom";
import LikeButton from "./LikeButton";
import { mediaUrl } from "../utils/api";
import { formatDate, makeExcerpt } from "../utils/format";

// Props: post, currentUserId (string), onDelete(post), onToggleLike(post)
function PostCard({ post, currentUserId, onDelete, onToggleLike }) {
  const { caption, media, mediaType, author, likes, commentsCount, createdAt } = post;

  const authorName = author?.name || "Unknown author";
  const authorUsername = author?.username || "unknown";
  const likedByMe = likes.includes(currentUserId);
  const isOwner = Boolean(author?._id) && author._id === currentUserId;
  const postPath = `/posts/${post._id}`;

  return (
    <article className="card post-card h-100">
      {/* Author */}
      <div className="card-body pb-3 flex-grow-0">
        <div className="d-flex align-items-center gap-2">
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
      </div>

      {/* Photo or video */}
      {media && mediaType === "video" && (
        <video
          className="post-media post-video"
          src={mediaUrl(media)}
          controls
          preload="metadata"
          playsInline
        />
      )}
      {media && mediaType !== "video" && (
        <Link to={postPath}>
          <img
            className="post-media"
            src={mediaUrl(media)}
            alt={`Photo by ${authorName}`}
            loading="lazy"
          />
        </Link>
      )}

      {/* Caption and actions */}
      <div className="card-body d-flex flex-column pt-3">
        {caption && (
          <p className="post-caption mb-3">
            <Link to={postPath} className="text-reset text-decoration-none">
              {makeExcerpt(caption, 220)}
            </Link>
          </p>
        )}

        <div className="mt-auto d-flex flex-wrap align-items-center gap-3 small">
          <LikeButton
            liked={likedByMe}
            count={likes.length}
            onToggle={() => onToggleLike(post)}
          />

          <Link to={postPath} className="text-body-secondary text-decoration-none">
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