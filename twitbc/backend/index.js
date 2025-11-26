import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import postRoutes from "./routes/postRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import feedRoutes from "./routes/feedRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";

// Setup path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from parent directory
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// Validate critical environment variables
if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET not found in environment variables");
  process.exit(1);
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Environment variables
const PORT = process.env.PORT || 3001;
const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://twitaidbuser:mkpk3426@twitai.vr6msyu.mongodb.net/?appName=Twitai";

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI, { dbName: "twitaidb" });
    console.log("✅ MongoDB connected to database: twitaidb");
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
};

// Initialize DB connection
connectDB();

// API Routes
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/feeds", feedRoutes);
app.use("/api/comments", commentRoutes);

// Root test route
app.get("/", (req, res) => {
  res.send("🚀 Twitai backend is running successfully!");
});

// Start server
app.listen(PORT, () => {
  console.log(`👍 Server listening on port ${PORT}`);
});
