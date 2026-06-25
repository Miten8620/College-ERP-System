import jwt from "jsonwebtoken"; // Changed from require

// 1. General Token Verification (Used by Student Routes)
export const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];

  if (!token) {
    return res.status(403).json({ message: "No token provided" });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "YOUR_SECRET_KEY",
    (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: "Unauthorized access" });
      }
      req.user = decoded;
      next();
    },
  );
};

// 2. Faculty-Specific Verification (Used by Faculty Routes)
export const verifyFaculty = (req, res, next) => {
  const authHeader =
    req.headers["authorization"] || req.headers["Authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(403)
      .json({ success: false, message: "No token provided" });
  }

  const secret = process.env.JWT_SECRET || "YOUR_SECRET_KEY";

  jwt.verify(token, secret, (err, decoded) => {
    if (err) {
      console.log("JWT Verify Error:", err.message);
      return res
        .status(403)
        .json({ success: false, message: "Token verification failed" });
    }

    console.log("User Role from Token:", decoded.role);

    if (decoded.role !== "faculty") {
      return res
        .status(403)
        .json({ success: false, message: "Forbidden: Not a faculty" });
    }

    req.user = decoded;
    next();
  });
};

// 3. ADMIN-SPECIFIC VERIFICATION
export const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access Denied: No Token" });
  }

  try {
    const verified = jwt.verify(
      token,
      process.env.JWT_SECRET || "YOUR_SECRET_KEY",
    );
    if (verified.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }
    req.user = verified;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid Token" });
  }
};
