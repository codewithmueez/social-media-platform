import { Outlet, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useAuth } from "../hooks/useAuth";

const guestLinks = [
  { label: "Login", to: "/login" },
  { label: "Register", to: "/register", primary: true },
];

const memberLinks = [
  { label: "Home", to: "/" },
  { label: "Create Post", to: "/create-post" },
  { label: "Profile", to: "/profile" },
];

// <Outlet /> is where the current page appears
function Layout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar
        brand="CampusBuzz"
        links={isAuthenticated ? memberLinks : guestLinks}
        user={isAuthenticated ? user : null}
        onLogout={handleLogout}
      />
      <main className="container py-5 flex-grow-1">
        <Outlet />
      </main>
      <Footer tagline="Connect. Share. Discover campus life." />
    </div>
  );
}

export default Layout;