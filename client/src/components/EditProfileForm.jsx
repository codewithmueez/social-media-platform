import { useState } from "react";

function validate({ name, bio }) {
  const errors = {};

  if (name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }
  if (bio.trim().length > 160) {
    errors.bio = "Bio must be at most 160 characters.";
  }
  return errors;
}

// Props: initialValues { name, bio }, onSubmit(values) async (throws on failure), onCancel
function EditProfileForm({ initialValues, onSubmit, onCancel }) {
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

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    setServerError("");

    try {
      await onSubmit({ name: values.name.trim(), bio: values.bio.trim() });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card card-body p-4 mb-4">
      <h2 className="h5 mb-3">Edit profile</h2>

      {serverError && (
        <div className="alert alert-danger" role="alert">
          {serverError}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="profile-name" className="form-label">
          Full name
        </label>
        <input
          id="profile-name"
          name="name"
          type="text"
          className={`form-control${errors.name ? " is-invalid" : ""}`}
          value={values.name}
          onChange={handleChange}
          autoComplete="name"
        />
        <div className="invalid-feedback">{errors.name}</div>
      </div>

      <div className="mb-3">
        <label htmlFor="profile-bio" className="form-label">
          Bio
        </label>
        <textarea
          id="profile-bio"
          name="bio"
          rows="3"
          className={`form-control${errors.bio ? " is-invalid" : ""}`}
          value={values.bio}
          onChange={handleChange}
          placeholder="Tell people a little about yourself"
        ></textarea>
        <div className="invalid-feedback">{errors.bio}</div>
        <div className="form-text text-end">{values.bio.length}/160</div>
      </div>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : "Save changes"}
        </button>
        <button type="button" className="btn btn-outline-primary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default EditProfileForm;