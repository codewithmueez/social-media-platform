import { useRef } from "react";

// Props: liked (boolean), count (number), onToggle (async function from the parent)
function LikeButton({ liked, count, onToggle }) {
  // A ref changes without re-rendering, so ignoring double clicks causes no flicker
  const busyRef = useRef(false);

  async function handleClick() {
    if (busyRef.current) return;
    busyRef.current = true;

    try {
      await onToggle();
    } finally {
      busyRef.current = false;
    }
  }

  return (
    <button
      type="button"
      className={`btn btn-sm like-btn ${liked ? "btn-primary liked" : "btn-outline-primary"}`}
      onClick={handleClick}
      aria-pressed={liked}
      aria-label={`${liked ? "Unlike" : "Like"} this post. ${count} ${count === 1 ? "like" : "likes"}`}
    >
      <span className="heart" aria-hidden="true">
        {liked ? "♥" : "♡"}
      </span>{" "}
      {count}
    </button>
  );
}

export default LikeButton;