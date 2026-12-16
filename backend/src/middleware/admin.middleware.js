const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Akses ditolak. Khusus admin."
    });
  }

  next();
};

module.exports = adminMiddleware;