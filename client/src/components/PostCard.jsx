import { API_URL } from "../utils/api";
import { formatDate, makeExcerpt } from "../utils/format";

// Props: post (one post object from the API), currentUserId (string)
function PostCard({ post, currentUserId }) {
  const { title, content, image, author, likes, commentsCount, createdAt } = post;

  const authorName = author?.name || "Unknown author";
  const authorUsername = author?.username || "unknown";
  const likedByMe = likes.includes(currentUserId);

  return (
    <article className="card post-card h-100">
      {image && (
        <img
          src={`${API_URL}${image}`}
          className="card-img-top"
          alt={`Cover image for ${title}`}
        />
      )}

      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="avatar" aria-hidden="true">
            {authorName.charAt(0).toUpperCase()}
          </span>
          <div className="lh-sm">
            <div className="fw-semibold">{authorName}</div>
            <div className="small text-body-secondary">
              @{authorUsername} · {formatDate(createdAt)}
            </div>
          </div>
        </div>

        <h2 className="card-title h5">{title}</h2>
        <p className="card-text">{makeExcerpt(content)}</p>

        <div className="mt-auto d-flex gap-3 small text-body-secondary">
          <span className={likedByMe ? "fw-semibold text-primary" : ""}>
            {likes.length} {likes.length === 1 ? "like" : "likes"}
          </span>
          <span>
            {commentsCount} {commentsCount === 1 ? "comment" : "comments"}
          </span>
        </div>
      </div>
    </article>
  );
}

export default PostCard;