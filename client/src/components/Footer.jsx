// Prop: tagline (string)
function Footer({ tagline }) {
  return (
    <footer className="border-top py-4 text-center text-body-secondary">
      <p className="mb-0">
        &copy; {new Date().getFullYear()} CampusBuzz. {tagline}
      </p>
    </footer>
  );
}

export default Footer;