import Navbar from "./Navbar";
import Footer from "./Footer";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Create Post", href: "/create-post" },
  { label: "Profile", href: "/profile" },
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register", primary: true },
];

// "children" is whatever you put between <Layout> and </Layout>
function Layout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar brand="CampusBuzz" links={navLinks} />
      <main className="container py-5 flex-grow-1">{children}</main>
      <Footer tagline="Connect. Share. Discover campus life." />
    </div>
  );
}

export default Layout;