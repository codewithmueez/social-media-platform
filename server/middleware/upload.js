const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Allowed types. We choose the extension ourselves (never trust the user's filename)
const ALLOWED = {
  "image/jpeg": { ext: ".jpg", kind: "image" },
  "image/png": { ext: ".png", kind: "image" },
  "image/webp": { ext: ".webp", kind: "image" },
  "image/gif": { ext: ".gif", kind: "image" },
  "video/mp4": { ext: ".mp4", kind: "video" },
  "video/webm": { ext: ".webm", kind: "video" },
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 30 * 1024 * 1024; // 30 MB

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const name =
      crypto.randomBytes(16).toString("hex") + ALLOWED[file.mimetype].ext;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_VIDEO_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED[file.mimetype]) return cb(null, true);
    cb(new Error("INVALID_TYPE"));
  },
});

// "image" or "video" for an allowed mimetype
function mediaKind(mimetype) {
  return ALLOWED[mimetype] ? ALLOWED[mimetype].kind : "";
}

// Wraps multer so upload problems become clean 400 responses.
// The form field must be called "media".
function uploadMedia(req, res, next) {
  upload.single("media")(req, res, (error) => {
    if (error) {
      if (
        error instanceof multer.MulterError &&
        error.code === "LIMIT_FILE_SIZE"
      ) {
        return res
          .status(400)
          .json({
            error: "File is too large. Photos up to 5 MB, videos up to 30 MB.",
          });
      }
      if (error instanceof multer.MulterError) {
        return res.status(400).json({ error: "Could not read the upload." });
      }
      if (error.message === "INVALID_TYPE") {
        return res.status(400).json({
          error: "Use a JPG, PNG, WEBP or GIF photo, or an MP4 or WebM video.",
        });
      }
      return next(error);
    }

    // Photos have a smaller limit than videos
    if (
      req.file &&
      mediaKind(req.file.mimetype) === "image" &&
      req.file.size > MAX_IMAGE_BYTES
    ) {
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({ error: "Photos can be up to 5 MB." });
    }

    next();
  });
}

module.exports = { uploadMedia, mediaKind, UPLOAD_DIR };
