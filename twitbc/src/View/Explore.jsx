// Explore.jsx - Trending and new feeds
import React, { useState, useEffect } from "react";
import Post from "../Components/Post";
import { postsAPI } from "../services/api";

const Explore = ({ currentUser }) => {
  const [posts, setPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await postsAPI.getAllPosts(token);
        if (response.success) {
          const transformedPosts = response.data.map((post) => ({
            id: post._id,
            author: {
              id: post.author._id,
              name: post.author.username,
              avatar: post.author.profilePic || "/default-avatar.png",
            },
            content: post.caption,
            images: post.imageUrl ? [post.imageUrl] : [],
            hashtags: [],
            timestamp: new Date(post.createdAt),
            likes: post.likes.length,
            comments: post.comments.length,
            reposts: 0,
            isLikedByUser: post.likes.includes(currentUser?.id),
            isSavedByUser: false,
            commentsData: post.comments || [],
          }));
          setPosts(transformedPosts);
          setError(null);
        } else {
          setError(response.error || "Failed to fetch posts");
        }
      } catch (err) {
        setError("Error fetching posts: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPosts();
    }
  }, [token, currentUser?.id]);

  const filteredPosts = posts.filter((post) =>
    post.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 pt-2 pb-24 flex items-center justify-center">
        <p className="text-dark-400">Loading posts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-900 pt-2 pb-24 flex items-center justify-center">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900 pt-2 pb-24">
      <div className="max-w-sm mx-auto px-4">
        <div className="mb-3 relative">
          <input
            type="text"
            placeholder="Search posts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-dark w-full pl-10 pr-4"
          />
          <svg
            className="absolute left-3 top-3 w-5 h-5 text-dark-400"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
        </div>
        {filteredPosts.length === 0 ? (
          <div className="text-center text-dark-400 mt-8">
            <p>{searchTerm ? "No posts found" : "No posts yet"}</p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <Post key={post.id} post={post} currentUser={currentUser} />
          ))
        )}
      </div>
    </div>
  );
};

export default Explore;
