import { useState } from "react";
import FormField from "../components/FormField";
import { apiRequest } from "../utils/api";
import { saveAuth } from "../utils/auth";
import { validateLogin } from "../utils/validators";

const initialValues = { email: "", password: "" };

function Login() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    setServerError("");

    try {
      const data = await apiRequest("/api/auth/login", {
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
          <h1 className="h3 mb-1">Login</h1>
          <p className="text-body-secondary">Welcome back to CampusBuzz!</p>

          {serverError && (
            <div className="alert alert-danger" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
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
              autoComplete="current-password"
            />

            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-3 mb-0 text-center">
            Don&apos;t have an account? <a href="/register">Register here</a>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;