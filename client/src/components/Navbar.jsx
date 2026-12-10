// Props: brand (string) and links (array of { label, href, primary? })
function Navbar({ brand, links }) {
  return (
    <header>
      <nav className="navbar navbar-expand-lg site-navbar border-bottom sticky-top">
        <div className="container">
          <a className="navbar-brand d-flex align-items-center gap-2" href="/">
            <img src="/logo.svg" alt="CampusBuzz logo" width="40" height="40" />
            {brand}
          </a>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
            aria-controls="mainNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              {links.map((link) => (
                <li className="nav-item" key={link.label}>
                  <a
                    className={link.primary ? "btn btn-primary" : "nav-link"}
                    href={link.href}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;