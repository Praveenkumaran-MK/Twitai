import User from "../Model/User.js";

/**
 * Personalized Feed:
 * Fetches posts from users that the logged-in user follows,
 * ordered by creation time, and gives slight priority to high-like posts.
 */
export const personalizedFeed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("following");
    if (!user) return res.status(404).json({ message: "User not found" });

    const followingIds = user.following.map(u => u._id);

    const posts = await Post.find({ author: { $in: followingIds } })
      .populate("author", "username profilePic")
      .populate({
        path: "comments",
        populate: { path: "user", select: "username" },
      })
      .sort({ createdAt: -1, likesCount: -1 }) // prioritize recent + liked
      .limit(30);

    res.json({ success: true, count: posts.length, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Trending Feed:
 * Shows globally popular posts based on like count and comment count.
 */
export const trendingFeed = async (req, res) => {
  try {
    const posts = await Post.aggregate([
      {
        $addFields: {
          likesCount: { $size: "$likes" },
          commentsCount: { $size: "$comments" },
        },
      },
      {
        $addFields: {
          engagementScore: {
            $add: [
              { $multiply: ["$likesCount", 2] },
              { $multiply: ["$commentsCount", 3] },
            ],
          },
        },
      },
      { $sort: { engagementScore: -1 } },
      { $limit: 10 },
    ]);

    res.json({ success: true, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Explore Feed:
 * Shows posts from users the current user doesn’t follow,
 * useful for discovering new people/content.
 */
export const exploreFeed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const followingIds = user.following.map(u => u._id);

    const posts = await Post.find({ author: { $nin: followingIds } })
      .populate("author", "username profilePic")
      .sort({ createdAt: -1 })
      .limit(15);

    res.json({ success: true, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
