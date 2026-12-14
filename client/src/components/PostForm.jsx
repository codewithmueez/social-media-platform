import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "../utils/api";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];
const ACCEPT = [...IMAGE_TYPES, ...VIDEO_TYPES].join(",");
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB, the same limits as the server
const MAX_VIDEO_BYTES = 30 * 1024 * 1024; // 30 MB
const MAX_CAPTION = 2000;

function validate(caption, file, keepsMedia) {
  const errors = {};

  if (caption.trim().length > MAX_CAPTION) {
    errors.caption = `Caption must be at most ${MAX_CAPTION} characters.`;
  }

  if (file) {
    if (IMAGE_TYPES.includes(file.type)) {
      if (file.size > MAX_IMAGE_BYTES) errors.media = "Photos can be up to 5 MB.";
    } else if (VIDEO_TYPES.includes(file.type)) {
      if (file.size > MAX_VIDEO_BYTES) errors.media = "Videos can be up to 30 MB.";
    } else {
      errors.media = "Use a JPG, PNG, WEBP or GIF photo, or an MP4 or WebM video.";
    }
  }

  // A post needs text or media
  if (!errors.caption && !errors.media && caption.trim() === "" && !file && !keepsMedia) {
    errors.caption = "Write something or add a photo or video.";
  }

  return errors;
}

function MediaPreview({ src, type }) {
  return (
    <div className="media-frame">
      {type === "video" ? (
        <video src={src} controls preload="metadata" playsInline />
      ) : (
        <img src={src} alt="Preview of your photo" />
      )}
    </div>
  );
}

// Props:
//   initialCaption  text to start with (empty for Create, filled for Edit)
//   currentMedia    { path, type } of the saved media (Edit only)
//   submitLabel / loadingLabel  button texts
//   onSubmit(formData)  async function: it should throw an Error if saving fails
function PostForm({
  initialCaption = "",
  currentMedia = null,
  submitLabel,
  loadingLabel,
  onSubmit,
}) {
  const [caption, setCaption] = useState(initialCaption);
  const [mediaFile, setMediaFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [removeCurrent, setRemoveCurrent] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);
  const previewRef = useRef(""); // remembers the preview URL so we can free it

  const hasCurrent = Boolean(currentMedia?.path);
  const keepsCurrent = hasCurrent && !removeCurrent;

  // Free the preview URL when the form closes
  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function setPreview(file) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);

    const url = file ? URL.createObjectURL(file) : "";
    previewRef.current = url;
    setPreviewUrl(url);
  }

  function handleFileChange(event) {
    const file = event.target.files[0] || null;
    setMediaFile(file);
    setPreview(file);
    setErrors((previous) => ({ ...previous, media: "", caption: "" }));
    setServerError("");
  }

  function clearFile() {
    setMediaFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = validate(caption, mediaFile, keepsCurrent);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // FormData is how a browser sends text AND a file in one request
    const formData = new FormData();
    formData.append("caption", caption.trim());
    if (mediaFile) {
      formData.append("media", mediaFile);
    } else if (removeCurrent) {
      formData.append("removeMedia", "true");
    }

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

  // What to show in the preview area
  let preview = null;
  if (mediaFile && !errors.media) {
    preview = {
      src: previewUrl,
      type: mediaFile.type.startsWith("video/") ? "video" : "image",
    };
  } else if (!mediaFile && keepsCurrent) {
    preview = { src: mediaUrl(currentMedia.path), type: currentMedia.type };
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-danger" role="alert">
          {serverError}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="caption" className="form-label">
          What&apos;s on your mind?
        </label>
        <textarea
          id="caption"
          name="caption"
          rows="5"
          className={`form-control${errors.caption ? " is-invalid" : ""}`}
          value={caption}
          onChange={(event) => {
            setCaption(event.target.value);
            setErrors((previous) => ({ ...previous, caption: "" }));
            setServerError("");
          }}
          placeholder="Share something with campus..."
          maxLength={MAX_CAPTION}
        ></textarea>
        <div className="invalid-feedback">{errors.caption}</div>
        <div className="form-text text-end">
          {caption.length}/{MAX_CAPTION}
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="media" className="form-label">
          Photo or video (optional)
        </label>
        <input
          id="media"
          name="media"
          type="file"
          accept={ACCEPT}
          className={`form-control${errors.media ? " is-invalid" : ""}`}
          onChange={handleFileChange}
          ref={fileInputRef}
        />
        <div className="invalid-feedback">{errors.media}</div>
        <div className="form-text">
          Photos (JPG, PNG, WEBP, GIF) up to 5 MB. Videos (MP4, WebM) up to 30 MB.
        </div>

        {preview && (
          <div className="mt-3">
            <MediaPreview src={preview.src} type={preview.type} />
            <button
              type="button"
              className="btn btn-outline-primary btn-sm mt-2"
              onClick={mediaFile ? clearFile : () => setRemoveCurrent(true)}
            >
              {mediaFile ? "Remove selected file" : "Remove current media"}
            </button>
          </div>
        )}

        {!mediaFile && hasCurrent && removeCurrent && (
          <div className="alert alert-warning mt-3 mb-0 d-flex justify-content-between align-items-center">
            <span>The current media will be removed when you save.</span>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => setRemoveCurrent(false)}
            >
              Undo
            </button>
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