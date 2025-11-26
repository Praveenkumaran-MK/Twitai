import express from "express";
import { personalizedFeed, trendingFeed, exploreFeed } from "../controllers/feedController.js";
import { Protect as verifyToken } from "../utils/verifyToken.js";

const router = express.Router();

// 🧠 Personalized Feed (for logged-in user)
router.get("/", verifyToken, personalizedFeed);

// 🔥 Trending Feed (most popular posts globally)
router.get("/trending", trendingFeed);

// 🌍 Explore Feed (discover new people)
router.get("/explore", verifyToken, exploreFeed);

export default router;
