const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Allowed types, and the extension we choose ourselves (never trust the user's filename)
const ALLOWED = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const name =
      crypto.randomBytes(16).toString("hex") + ALLOWED[file.mimetype];
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED[file.mimetype]) return cb(null, true);
    cb(new Error("INVALID_TYPE"));
  },
});

// Wraps multer so upload problems become clean 400 responses
function uploadImage(req, res, next) {
  upload.single("image")(req, res, (error) => {
    if (!error) return next();

    if (
      error instanceof multer.MulterError &&
      error.code === "LIMIT_FILE_SIZE"
    ) {
      return res.status(400).json({ error: "Image must be 2 MB or smaller." });
    }
    if (error.message === "INVALID_TYPE") {
      return res
        .status(400)
        .json({ error: "Only JPG, PNG, WEBP or GIF images are allowed." });
    }
    next(error);
  });
}

module.exports = { uploadImage, UPLOAD_DIR };
