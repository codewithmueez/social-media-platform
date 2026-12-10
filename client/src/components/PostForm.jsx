import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../utils/api";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB, the same limit as the server

function validate(values, imageFile) {
  const errors = {};

  const title = values.title.trim();
  if (title.length < 3 || title.length > 120) {
    errors.title = "Title must be 3 to 120 characters.";
  }
  if (values.content.trim().length < 10) {
    errors.content = "Content must be at least 10 characters.";
  }

  if (imageFile) {
    if (!ALLOWED_TYPES.includes(imageFile.type)) {
      errors.image = "Only JPG, PNG, WEBP or GIF images are allowed.";
    } else if (imageFile.size > MAX_IMAGE_BYTES) {
      errors.image = "Image must be 2 MB or smaller.";
    }
  }

  return errors;
}

// Props:
//   initialValues  { title, content }  (empty for Create, filled for Edit)
//   currentImage   saved image path, e.g. "/uploads/ab12.jpg" (Edit only)
//   submitLabel / loadingLabel  button texts
//   onSubmit(formData)  async function: it should throw an Error if saving fails
function PostForm({
  initialValues = { title: "", content: "" },
  currentImage = "",
  submitLabel,
  loadingLabel,
  onSubmit,
}) {
  const [values, setValues] = useState(initialValues);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);
  const previewRef = useRef(""); // remembers the preview URL so we can free it

  // Free the preview URL when the form closes
  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setServerError("");
  }

  function setPreview(file) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);

    const url = file ? URL.createObjectURL(file) : "";
    previewRef.current = url;
    setPreviewUrl(url);
  }

  function handleImageChange(event) {
    const file = event.target.files[0] || null;
    setImageFile(file);
    setPreview(file);
    setErrors((previous) => ({ ...previous, image: "" }));
    setServerError("");
  }

  function clearImage() {
    setImageFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = validate(values, imageFile);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // FormData is how a browser sends text fields AND a file in one request
    const formData = new FormData();
    formData.append("title", values.title.trim());
    formData.append("content", values.content.trim());
    if (imageFile) formData.append("image", imageFile);

    setLoading(true);
    setServerError("");

    try {
      await onSubmit(formData);
    } catch (error) {
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  }

  const shownImage = previewUrl || (currentImage ? `${API_URL}${currentImage}` : "");

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-danger" role="alert">
          {serverError}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="title" className="form-label">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className={`form-control form-control-lg${errors.title ? " is-invalid" : ""}`}
          value={values.title}
          onChange={handleChange}
          placeholder="Give your post a title"
          maxLength={120}
        />
        <div className="invalid-feedback">{errors.title}</div>
        <div className="form-text text-end">{values.title.length}/120</div>
      </div>

      <div className="mb-3">
        <label htmlFor="content" className="form-label">
          Article
        </label>
        <textarea
          id="content"
          name="content"
          rows="10"
          className={`form-control${errors.content ? " is-invalid" : ""}`}
          value={values.content}
          onChange={handleChange}
          placeholder="Write your article here..."
        ></textarea>
        <div className="invalid-feedback">{errors.content}</div>
        <div className="form-text text-end">{values.content.length} characters</div>
      </div>

      <div className="mb-4">
        <label htmlFor="image" className="form-label">
          Cover image {currentImage ? "(choose a file to replace the current one)" : "(optional)"}
        </label>
        <input
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className={`form-control${errors.image ? " is-invalid" : ""}`}
          onChange={handleImageChange}
          ref={fileInputRef}
        />
        <div className="invalid-feedback">{errors.image}</div>
        <div className="form-text">JPG, PNG, WEBP or GIF, up to 2 MB.</div>

        {shownImage && !errors.image && (
          <div className="mt-3">
            <div className="ratio ratio-16x9">
              <img
                src={shownImage}
                alt="Cover preview"
                className="object-fit-cover rounded border"
              />
            </div>
            {previewUrl && (
              <button
                type="button"
                className="btn btn-outline-primary btn-sm mt-2"
                onClick={clearImage}
              >
                Remove selected image
              </button>
            )}
          </div>
        )}
      </div>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? loadingLabel : submitLabel}
        </button>
        <Link to="/" className="btn btn-outline-primary">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default PostForm;