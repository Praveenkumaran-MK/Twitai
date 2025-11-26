import express from "express";
import {
  registerUser,
  verifyEmail,
  loginUser,
  getUserProfile,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// register and verify
router.post("/register", registerUser);
router.get("/verify/:token", verifyEmail);
router.post("/login", loginUser);

// user account management
router.get("/profile", protect, getUserProfile);
router.put("/update", protect, updateUser);
router.delete("/delete", protect, deleteUser);

export default router;
