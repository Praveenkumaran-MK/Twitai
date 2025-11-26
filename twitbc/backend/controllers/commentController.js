import Comment from "../Model/User.js";
import Post from "../Model/User.js";
import User from "../Model/User.js";
export const addComment = async (req, res) => {
  const { text } = req.body;
  const comment = await Comment.create({
    text,
    user: req.user._id,
    post: req.params.postId,
  });
  await Post.findByIdAndUpdate(req.params.postId, { $push: { comments: comment._id } });
  res.status(201).json(comment);
};

export const getAllComments = async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId }).populate("user", "username");
  res.json(comments);
};

export const deleteComment = async (req, res) => {
  await Comment.findByIdAndDelete(req.params.commentId);
  res.json({ message: "Comment deleted" });
};

export const updateComment = async (req, res) => {
  const { text } = req.body;
  await Comment.findByIdAndUpdate(req.params.commentId, { text });
  res.json({ message: "Comment updated" });
};