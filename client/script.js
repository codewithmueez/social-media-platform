// ========== CampusBuzz: validation functions (Day 6) ==========

// Pattern: some text, "@", some text, ".", some text, with no spaces
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateName(name) {
  return name.trim().length >= 2;
}

function validateUsername(username) {
  const cleaned = username.trim();
  return cleaned.length >= 3 && cleaned.length <= 20 && !cleaned.includes(" ");
}

function validateEmail(email) {
  return emailPattern.test(email.trim());
}

function validatePassword(password) {
  return password.length >= 6;
}

// Returns an array of error messages. An empty array means everything is valid.
function validateRegister(name, username, email, password) {
  const errors = [];

  if (!validateName(name)) {
    errors.push("Name must be at least 2 characters.");
  }

  if (!validateUsername(username)) {
    errors.push("Username must be 3 to 20 characters with no spaces.");
  }

  if (!validateEmail(email)) {
    errors.push("Please enter a valid email address.");
  }

  if (!validatePassword(password)) {
    errors.push("Password must be at least 6 characters.");
  }

  return errors;
}

// ========== Quick tests (we'll remove these before Day 8) ==========
console.log(validateEmail("ali@uni.edu")); // true
console.log(validateEmail("ali@uni")); // false
console.log(validatePassword("12345")); // false
console.log(validateUsername("ali khan")); // false (has a space)

console.log(validateRegister("Ali Khan", "ali khan", "bad-email", "123"));
// 3 errors: username, email, password

console.log(validateRegister("Ali Khan", "alikhan", "ali@uni.edu", "secret1"));
// []
