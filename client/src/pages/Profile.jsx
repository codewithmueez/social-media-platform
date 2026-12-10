import { useAuth } from "../hooks/useAuth";

function Profile() {
  const { user } = useAuth();

  return (
    <section>
      <h1 className="h3">{user.name}</h1>
      <p className="text-body-secondary">@{user.username}</p>
      <p className="text-body-secondary">The full profile page arrives on Day 23.</p>
    </section>
  );
}

export default Profile;