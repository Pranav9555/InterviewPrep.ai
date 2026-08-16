import jwt from "jsonwebtoken";

const isAuth = (req, res, next) => {
  try {
    console.log("========== AUTH CHECK ==========");
    console.log("Origin:", req.headers.origin);
    console.log("Cookies:", req.cookies);

    const token = req.cookies?.token;

    if (!token) {
      console.log("❌ TOKEN NOT FOUND");

      return res.status(401).json({
        success: false,
        message: "Token not found",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    console.log("✅ TOKEN VALID");
    console.log("User ID:", decoded.userId);

    req.userId = decoded.userId;

    next();
  } catch (error) {
    console.error("❌ AUTH ERROR:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default isAuth;