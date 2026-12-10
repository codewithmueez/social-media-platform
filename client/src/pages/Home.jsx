import { useAuth } from "../hooks/useAuth";

function Home() {
  const { user } = useAuth();

  return (
    <section>
      <h1 className="display-5 fw-bold">Welcome back, {user.name.split(" ")[0]}</h1>
      <p className="lead">
        Connect. Share. Discover campus life. The feed arrives on Day 20.
      </p>
    </section>
  );
}

export default Home;