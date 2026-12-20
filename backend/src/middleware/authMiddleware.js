import jwt from "jsonwebtoken"

export function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // console.log(decoded);
    req.user = decoded; // attach to request
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}