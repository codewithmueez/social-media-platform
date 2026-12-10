// ========== CampusBuzz: register form validation (Day 8) ==========
// Uses the validate functions from script.js (so script.js must load first)

const registerForm = document.getElementById("registerForm");
const registerSuccess = document.getElementById("registerSuccess");

// Each field: its input, the Day 6 check function, and the error message
const registerFields = [
  {
    input: document.getElementById("name"),
    check: validateName,
    message: "Name must be at least 2 characters.",
  },
  {
    input: document.getElementById("username"),
    check: validateUsername,
    message: "Username must be 3 to 20 characters with no spaces.",
  },
  {
    input: document.getElementById("email"),
    check: validateEmail,
    message: "Please enter a valid email address.",
  },
  {
    input: document.getElementById("password"),
    check: validatePassword,
    message: "Password must be at least 6 characters.",
  },
];

// Show an error under an input (the .invalid-feedback div right after it)
function setError(input, message) {
  input.classList.add("is-invalid");
  input.nextElementSibling.textContent = message;
}

function clearError(input) {
  input.classList.remove("is-invalid");
  input.nextElementSibling.textContent = "";
}

registerForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  try {
    registerSuccess.classList.add("d-none");
    let isValid = true;

    for (const field of registerFields) {
      clearError(field.input);

      if (!field.check(field.input.value)) {
        setError(field.input, field.message);
        isValid = false;
      }
    }

    if (isValid) {
      registerSuccess.classList.remove("d-none");
      registerForm.reset();
    }
  } catch (error) {
    console.error("Register form error:", error);
  }
});

// Clear a field's error as soon as the user starts fixing it
for (const field of registerFields) {
  field.input.addEventListener("input", () => clearError(field.input));
}
