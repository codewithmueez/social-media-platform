const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister({ name, username, email, password }) {
  const errors = {};

  if (name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  const cleanUsername = username.trim();
  if (
    cleanUsername.length < 3 ||
    cleanUsername.length > 20 ||
    /\s/.test(cleanUsername)
  ) {
    errors.username = "Username must be 3 to 20 characters with no spaces.";
  }

  if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (password.length < 6 || password.length > 72) {
    errors.password = "Password must be 6 to 72 characters.";
  }

  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};

  if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (password === "") {
    errors.password = "Password is required.";
  }

  return errors;
}
