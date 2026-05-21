const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "crisisnetworksecret";

// Check if user is logged in
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Access Denied: No token" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ message: "Invalid Token" });
  }
};

// Check if user is Admin
const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role !== "Admin") {
      return res.status(403).json({ message: "Access Denied: Admins only" });
    }
    next();
  });
};

module.exports = { verifyToken, verifyAdmin };
