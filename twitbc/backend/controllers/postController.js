import { Post } from "../Model/User.js";
import User from "../Model/User.js";
// ✅ Create Post
export const createPost = async (req, res) => {
  try {
    const { caption, imageUrl } = req.body;
    const post = await Post.create({ caption, imageUrl, author: req.user._id });
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to create post", error });
  }
};

// ✅ Get All Posts
export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "username email")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Failed to get posts", error });
  }
};

// ✅ Get Single Post by ID
export const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      "author",
      "username"
    );
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch post", error });
  }
};

// ✅ Update Post
export const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    post.caption = req.body.caption || post.caption;
    post.imageUrl = req.body.imageUrl || post.imageUrl;
    const updated = await post.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Update failed", error });
  }
};

// ✅ Delete Post
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    await post.deleteOne();
    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed", error });
  }
};

// ✅ Like Post
export const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (!post.likes.includes(req.user._id)) {
      post.likes.push(req.user._id);
      await post.save();
    }
    res.json({ message: "Post liked", likesCount: post.likes.length });
  } catch (error) {
    res.status(500).json({ message: "Like failed", error });
  }
};

// ✅ Unlike Post
export const unlikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.likes = post.likes.filter(
      (id) => id.toString() !== req.user._id.toString()
    );
    await post.save();
    res.json({ message: "Post unliked", likesCount: post.likes.length });
  } catch (error) {
    res.status(500).json({ message: "Unlike failed", error });
  }
};

// ✅ Save Post
export const savePost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const postId = req.params.id;

    if (!user.savedPosts.includes(postId)) {
      user.savedPosts.push(postId);
      await user.save();
    }

    res.json({ message: "Post saved", savedPosts: user.savedPosts });
  } catch (error) {
    res.status(500).json({ message: "Save failed", error });
  }
};

// ✅ Unsave Post
export const unsavePost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.savedPosts = user.savedPosts.filter(
      (id) => id.toString() !== req.params.id
    );
    await user.save();

    res.json({ message: "Post unsaved", savedPosts: user.savedPosts });
  } catch (error) {
    res.status(500).json({ message: "Unsave failed", error });
  }
};
