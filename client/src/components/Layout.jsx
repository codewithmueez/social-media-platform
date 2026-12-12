import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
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

function getPageTitle(pathname) {
  if (pathname === "/") return "Home";
  if (pathname === "/create-post") return "Create post";
  if (pathname.startsWith("/posts/")) return pathname.endsWith("/edit") ? "Edit post" : "Post";
  if (pathname.startsWith("/profile")) return "Profile";
  if (pathname === "/login") return "Login";
  if (pathname === "/register") return "Register";
  return "Page not found";
}

// <Outlet /> is where the current page appears
function Layout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Runs on every page change
  useEffect(() => {
    document.title = `${getPageTitle(pathname)} | CampusBuzz`;
    window.scrollTo(0, 0);
  }, [pathname]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <a href="#main" className="visually-hidden-focusable skip-link">
        Skip to main content
      </a>
      <Navbar
        brand="CampusBuzz"
        links={isAuthenticated ? memberLinks : guestLinks}
        user={isAuthenticated ? user : null}
        onLogout={handleLogout}
      />
      <main id="main" tabIndex="-1" className="container py-5 flex-grow-1">
        <Outlet />
      </main>
      <Footer tagline="Connect. Share. Discover campus life." />
    </div>
  );
}

export default Layout;