const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Runs before protected routes: checks the token, then sets req.user
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Not authorized, no token." });
    }

    const token = header.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      // Wrong secret, tampered, malformed or expired
      return res
        .status(401)
        .json({ error: "Not authorized, invalid or expired token." });
    }

    // Make sure the account still exists
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ error: "Not authorized, user no longer exists." });
    }

    req.user = user; // available to every route after this
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = protect;
