// routes/commentRoutes.js
import express from "express";
import {
  addComment,
  getAllComments,
  updateComment,
  deleteComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add a new comment to a post
router.post("/:postId", protect, addComment);

// Get all comments for a particular post
router.get("/post/:postId", getAllComments);

// Update a specific comment
router.put("/:id", protect, updateComment);

// Delete a specific comment
router.delete("/:id", protect, deleteComment);

export default router;
