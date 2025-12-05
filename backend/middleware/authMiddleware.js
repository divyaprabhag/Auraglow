//middleware/authMiddleware.js
const jwt = require("jsonwebtoken");

// ✅ Cookie-based auth middleware
const authMiddleware = (req, res, next) => {
  const token = req.cookies.token; // ✅ read token from cookie

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: No token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admins only" });
  }
  next();
};

module.exports = { authMiddleware, verifyAdmin };
