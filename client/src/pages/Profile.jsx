import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import EditProfileForm from "../components/EditProfileForm";
import FollowListModal from "../components/FollowListModal";
import PostCard from "../components/PostCard";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../utils/api";
import { formatDate } from "../utils/format";
import { toggleLikeLocally } from "../utils/likes";

function ProfileView({ profileId }) {
  const { user, token, login, logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [followBusy, setFollowBusy] = useState(false);

  // Followers / following list dialog
  const [listType, setListType] = useState(null); // null, "followers" or "following"
  const [people, setPeople] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [busyPersonId, setBusyPersonId] = useState(null);

  // Delete-post dialog
  const [postToDelete, setPostToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Load the profile and the user's posts together
  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [profileData, postData] = await Promise.all([
          apiRequest(`/api/users/${profileId}`, { token }),
          apiRequest(`/api/users/${profileId}/posts`, { token }),
        ]);

        if (!ignore) {
          setProfile(profileData);
          setPosts(postData);
        }
      } catch (err) {
        if (ignore) return;

        if (err.status === 401) {
          logout();
          return;
        }
        // 400 = malformed id, 404 = no such user
        setError(
          err.status === 400 || err.status === 404 ? "This user does not exist." : err.message,
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [profileId, token, logout, reloadKey]);

  // Load the followers or following list when the dialog opens
  useEffect(() => {
    if (!listType) return;
    let ignore = false;

    async function loadList() {
      try {
        const data = await apiRequest(`/api/users/${profileId}/${listType}`, { token });
        if (!ignore) setPeople(data);
      } catch (err) {
        if (ignore) return;

        if (err.status === 401) {
          logout();
          return;
        }
        setListError(err.message);
      } finally {
        if (!ignore) setListLoading(false);
      }
    }

    loadList();

    return () => {
      ignore = true;
    };
  }, [listType, profileId, token, logout]);

  // Quietly refresh the numbers (likes received, posts count...) after a change
  const refreshProfile = useCallback(async () => {
    try {
      const data = await apiRequest(`/api/users/${profileId}`, { token });
      setProfile(data);
    } catch {
      // Not important: the numbers update on the next visit
    }
  }, [profileId, token]);

  function handleReload() {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  }

  // ----- Edit profile -----
  async function handleSaveProfile(values) {
    try {
      const data = await apiRequest(`/api/users/${profileId}`, {
        method: "PUT",
        body: values,
        token,
      });

      setProfile(data);
      // Keep the saved login in step, so the navbar greeting shows the new name
      login(token, { ...user, name: data.name, bio: data.bio });
      // Cards on this page show the author's name too
      setPosts((previous) =>
        previous.map((post) => ({ ...post, author: { ...post.author, name: data.name } })),
      );
      setEditing(false);
      setNotice("Profile updated.");
    } catch (err) {
      if (err.status === 401) logout();
      throw err; // EditProfileForm shows the message
    }
  }

  // ----- Follow / unfollow (optimistic: change first, undo on failure) -----
  async function handleToggleFollow() {
    if (followBusy) return;

    const before = { isFollowing: profile.isFollowing, followersCount: profile.followersCount };
    setActionError("");
    setFollowBusy(true);

    setProfile((previous) => ({
      ...previous,
      isFollowing: !previous.isFollowing,
      followersCount: previous.followersCount + (previous.isFollowing ? -1 : 1),
    }));

    try {
      const data = await apiRequest(`/api/users/${profileId}/follow`, {
        method: "POST",
        token,
      });
      // Use the server's numbers as the truth
      setProfile((previous) => ({
        ...previous,
        isFollowing: data.following,
        followersCount: data.followersCount,
      }));
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setProfile((previous) => ({ ...previous, ...before }));
      setActionError("Could not update follow status. Please try again.");
    } finally {
      setFollowBusy(false);
    }
  }

  // ----- Followers / following dialog -----
  function openList(type) {
    setPeople([]);
    setListError("");
    setListLoading(true);
    setListType(type);
  }

  const closeList = useCallback(() => setListType(null), []);

  async function handleListToggle(person) {
    setBusyPersonId(person.id);
    setListError("");

    try {
      const data = await apiRequest(`/api/users/${person.id}/follow`, {
        method: "POST",
        token,
      });

      setPeople((previous) =>
        previous.map((item) =>
          item.id === person.id ? { ...item, isFollowedByMe: data.following } : item,
        ),
      );

      // On your own profile, following someone changes YOUR "following" number
      if (profile.isOwnProfile) {
        setProfile((previous) => ({
          ...previous,
          followingCount: previous.followingCount + (data.following ? 1 : -1),
        }));
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setListError(err.message);
    } finally {
      setBusyPersonId(null);
    }
  }

  // ----- Likes on the posts shown here -----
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
      refreshProfile(); // "Likes received" may have changed
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setPosts((previous) =>
        previous.map((item) =>
          item._id === post._id ? { ...item, likes: previousLikes } : item,
        ),
      );
      setActionError("Could not update your like. Please try again.");
    }
  }

  // ----- Delete one of your own posts -----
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

      setPosts((previous) => previous.filter((post) => post._id !== postToDelete._id));
      setPostToDelete(null);
      setNotice("Post deleted.");
      refreshProfile();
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

  // ----- What to show -----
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
      <div
        className="alert alert-danger d-flex justify-content-between align-items-center"
        role="alert"
      >
        <span>
          {error} <Link to="/">Back to the feed</Link>
        </span>
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleReload}>
          Try again
        </button>
      </div>
    );
  }

  const firstName = profile.name.split(" ")[0];

  const stats = [
    { label: "Posts", value: profile.postsCount },
    { label: "Likes received", value: profile.likesReceived },
    { label: "Comments", value: profile.commentsCount },
    { label: "Followers", value: profile.followersCount, list: "followers" },
    { label: "Following", value: profile.followingCount, list: "following" },
  ];

  return (
    <section>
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

      {/* Header */}
      <div className="card card-body p-4 mb-4">
        <div className="d-flex flex-wrap align-items-start gap-4">
          <span className="avatar avatar-lg" aria-hidden="true">
            {profile.name.charAt(0).toUpperCase()}
          </span>

          <div className="flex-grow-1">
            <h1 className="h3 mb-0">{profile.name}</h1>
            <p className="text-body-secondary mb-2">
              @{profile.username} · Joined {formatDate(profile.createdAt)}
            </p>

            {profile.bio ? (
              <p className="mb-2 post-content">{profile.bio}</p>
            ) : (
              <p className="text-body-secondary mb-2">
                {profile.isOwnProfile
                  ? "Add a short bio so people know who you are."
                  : "No bio yet."}
              </p>
            )}

            {profile.isOwnProfile && profile.email && (
              <p className="small text-body-secondary mb-0">
                Email: {profile.email} (only visible to you)
              </p>
            )}
          </div>

          <div>
            {profile.isOwnProfile ? (
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={() => setEditing((previous) => !previous)}
              >
                {editing ? "Close editor" : "Edit profile"}
              </button>
            ) : (
              <button
                type="button"
                className={`btn ${profile.isFollowing ? "btn-outline-primary" : "btn-primary"}`}
                onClick={handleToggleFollow}
                disabled={followBusy}
                aria-pressed={profile.isFollowing}
              >
                {profile.isFollowing ? "Unfollow" : "Follow"}
              </button>
            )}
          </div>
        </div>
      </div>

      {editing && (
        <EditProfileForm
          initialValues={{ name: profile.name, bio: profile.bio }}
          onSubmit={handleSaveProfile}
          onCancel={() => setEditing(false)}
        />
      )}

      {/* Stats table */}
      <h2 className="h4 mb-3">Statistics</h2>
      <div className="table-responsive mb-5">
        <table className="table table-hover mb-0">
          <caption>Statistics for {profile.name}</caption>
          <thead>
            <tr>
              <th scope="col">Statistic</th>
              <th scope="col">Count</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((stat) => (
              <tr key={stat.label}>
                <td>{stat.label}</td>
                <td>
                  {stat.list ? (
                    <button
                      type="button"
                      className="btn btn-link p-0 align-baseline fw-semibold text-decoration-none"
                      onClick={() => openList(stat.list)}
                      aria-label={`${stat.value} ${stat.label.toLowerCase()}, view the list`}
                    >
                      {stat.value}
                    </button>
                  ) : (
                    stat.value
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Posts */}
      <h2 className="h4 mb-3">
        {profile.isOwnProfile ? "Your posts" : `Posts by ${firstName}`}
      </h2>

      {posts.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-body-secondary">
            {profile.isOwnProfile
              ? "You have not published anything yet."
              : `${firstName} has not published anything yet.`}
          </p>
          {profile.isOwnProfile && (
            <Link to="/create-post" className="btn btn-primary">
              Write your first post
            </Link>
          )}
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {posts.map((post) => (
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

      {listType && (
        <FollowListModal
          title={listType === "followers" ? "Followers" : "Following"}
          people={people}
          loading={listLoading}
          error={listError}
          currentUserId={user.id}
          busyId={busyPersonId}
          onToggle={handleListToggle}
          onClose={closeList}
        />
      )}

      {postToDelete && (
        <ConfirmModal
          title="Delete this post?"
          message={`"${postToDelete.title}" and its comments will be permanently deleted.`}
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

// /profile shows YOU, /profile/:id shows anyone.
// key={profileId} makes React start fresh whenever the id changes,
// so one person's data never leaks into another person's page.
function Profile() {
  const { id } = useParams();
  const { user } = useAuth();
  const profileId = id || user.id;

  return <ProfileView key={profileId} profileId={profileId} />;
}

export default Profile;