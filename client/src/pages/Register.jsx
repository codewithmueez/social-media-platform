import { useState } from "react";
import FormField from "../components/FormField";
import { apiRequest } from "../utils/api";
import { saveAuth } from "../utils/auth";
import { validateRegister } from "../utils/validators";

const initialValues = { name: "", username: "", email: "", password: "" };

function Register() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // One handler for every field: the input's name says which value to update
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" })); // clear that field's error
    setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return; // stop: show errors, send nothing

    setLoading(true);
    setServerError("");

    try {
      const data = await apiRequest("/api/auth/register", {
        method: "POST",
        body: values,
      });
      saveAuth(data.token, data.user);
      window.location.assign("/"); // Day 19 replaces this with the router
    } catch (error) {
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-8 col-lg-5">
        <div className="card card-body p-4">
          <h1 className="h3 mb-1">Register</h1>
          <p className="text-body-secondary">Join CampusBuzz and start sharing.</p>

          {serverError && (
            <div className="alert alert-danger" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <FormField
              id="name"
              label="Full name"
              value={values.name}
              onChange={handleChange}
              error={errors.name}
              placeholder="Ali Khan"
              autoComplete="name"
            />
            <FormField
              id="username"
              label="Username"
              value={values.username}
              onChange={handleChange}
              error={errors.username}
              placeholder="alikhan"
              autoComplete="username"
            />
            <FormField
              id="email"
              label="Email"
              type="email"
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="you@university.edu"
              autoComplete="email"
            />
            <FormField
              id="password"
              label="Password"
              type="password"
              value={values.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="new-password"
            />

            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>

          <p className="mt-3 mb-0 text-center">
            Already have an account? <a href="/login">Log in here</a>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;