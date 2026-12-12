import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

// Props: title, people, loading, error, currentUserId, busyId, onToggle(person), onClose
function FollowListModal({
  title,
  people,
  loading,
  error,
  currentUserId,
  busyId,
  onToggle,
  onClose,
}) {
  const [search, setSearch] = useState("");

  // Escape closes the dialog, and the page behind it stops scrolling
  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKey);
    document.body.classList.add("modal-open");

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.classList.remove("modal-open");
    };
  }, [onClose]);

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    if (!text) return people;

    return people.filter(
      (person) =>
        person.name.toLowerCase().includes(text) ||
        person.username.toLowerCase().includes(text),
    );
  }, [people, search]);

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="followListTitle"
        onClick={onClose}
      >
        <div
          className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title h5" id="followListTitle">
                {title}
              </h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
            </div>

            <div className="modal-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {loading && (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              )}

              {!loading && people.length > 0 && (
                <input
                  type="search"
                  className="form-control mb-3"
                  placeholder="Search people"
                  aria-label="Search people"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              )}

              {!loading && !error && people.length === 0 && (
                <p className="text-body-secondary text-center py-3 mb-0">No one here yet.</p>
              )}

              {!loading && people.length > 0 && visible.length === 0 && (
                <p className="text-body-secondary mb-0">No one matches your search.</p>
              )}

              <ul className="list-unstyled mb-0">
                {visible.map((person) => (
                  <li key={person.id} className="d-flex align-items-center gap-3 py-2">
                    <span className="avatar" aria-hidden="true">
                      {person.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="flex-grow-1 lh-sm">
                      <Link
                        to={`/profile/${person.id}`}
                        className="fw-semibold text-reset text-decoration-none"
                      >
                        {person.name}
                      </Link>
                      <div className="small text-body-secondary">@{person.username}</div>
                    </div>

                    {/* You can't follow yourself, so no button on your own row */}
                    {person.id !== currentUserId && (
                      <button
                        type="button"
                        className={`btn btn-sm ${person.isFollowedByMe ? "btn-outline-primary" : "btn-primary"}`}
                        disabled={busyId === person.id}
                        onClick={() => onToggle(person)}
                      >
                        {person.isFollowedByMe ? "Unfollow" : "Follow"}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default FollowListModal;