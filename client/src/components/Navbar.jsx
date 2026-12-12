import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

// Props: brand, links ([{ label, to, primary? }]), user (or null), onLogout
function Navbar({ brand, links, user, onLogout }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header>
      <nav className="navbar navbar-expand-lg site-navbar border-bottom sticky-top">
        <div className="container">
          <Link
            className="navbar-brand d-flex align-items-center gap-2"
            to="/"
            onClick={close}
          >
            <img src="/logo.svg" alt="CampusBuzz logo" width="40" height="40" />
            {brand}
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="mainNav"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen((previous) => !previous)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse${open ? " show" : ""}`} id="mainNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-2 gap-lg-2">
              {links.map((link) => (
                <li className="nav-item" key={link.label}>
                  {link.primary ? (
                    <Link className="btn btn-primary" to={link.to} onClick={close}>
                      {link.label}
                    </Link>
                  ) : (
                    <NavLink
                      end
                      className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                      to={link.to}
                      onClick={close}
                    >
                      {link.label}
                    </NavLink>
                  )}
                </li>
              ))}

              {user && (
                <>
                  <li className="nav-item">
                    <span className="navbar-text">Hi, {user.name.split(" ")[0]}</span>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => {
                        close();
                        onLogout();
                      }}
                    >
                      Logout
                    </button>
                  </li>
                </>
              )}

              <li className="nav-item">
                <ThemeToggle />
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;