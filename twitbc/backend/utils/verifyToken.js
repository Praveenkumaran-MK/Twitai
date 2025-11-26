import jwt from "jsonwebtoken";
import User from "../Model/User.js";

export const Protect = async (req, res, next) => {
  try {
    // 1️⃣ Check if the token is present in headers
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "No token provided, authorization denied" });
    }

    // 2️⃣ Verify the token using your secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3️⃣ Find the user by decoded ID (payload)
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 4️⃣ Attach user info to request for later use
    req.user = user;

    // 5️⃣ Continue to the next middleware or route
    next();
  } catch (error) {
    console.error("Error in Protect middleware:", error.message);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
