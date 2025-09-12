const isAdmin = (req, res, next) => {
  const role = req.user?.role;
  if (role === "admin" || role === 2 || role === "2") {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Admins only" });
  }
};

module.exports = { isAdmin };
