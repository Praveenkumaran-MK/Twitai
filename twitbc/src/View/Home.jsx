// Home.jsx - Personalized feed fetching posts from backend
import React, { useState, useEffect } from "react";
import Post from "../Components/Post";
import Comments from "../Components/Comments";
import { postsAPI, commentsAPI } from "../services/api";

const Home = ({ currentUser }) => {
  const [posts, setPosts] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  // Fetch posts from backend on component mount
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await postsAPI.getAllPosts(token);
        if (response.success) {
          // Transform backend data to match component format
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
            commentsData:
              (post.comments || []).map((comment) => ({
                id: comment._id || Math.random(),
                content: comment.text,
                author: {
                  id: comment.username,
                  name: comment.username,
                  avatar: "/default-avatar.png",
                },
                timestamp: new Date(post.createdAt),
                likes: 0,
                isLikedByUser: false,
                replies: [],
              })) || [],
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

  const handleLike = async (postId, isLiked) => {
    try {
      if (isLiked) {
        await postsAPI.likePost(postId, token);
      } else {
        await postsAPI.unlikePost(postId, token);
      }
      // Update local state immediately
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? {
                ...post,
                isLikedByUser: isLiked,
                likes: isLiked ? post.likes + 1 : post.likes - 1,
              }
            : post
        )
      );
    } catch (err) {
      console.error("Error updating like:", err);
    }
  };

  const handleSave = async (postId, isSaved) => {
    if (isSaved) {
      await postsAPI.savePost(postId, token);
    } else {
      await postsAPI.unsavePost(postId, token);
    }
  };

  const handleDelete = async (postId) => {
    const response = await postsAPI.deletePost(postId, token);
    if (response.success) {
      setPosts(posts.filter((p) => p.id !== postId));
    }
  };

  const handleAddComment = async (postId, commentText) => {
    try {
      const response = await commentsAPI.addComment(postId, commentText, token);
      if (response.success) {
        // Add new comment to the post
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  comments: post.comments + 1,
                  commentsData: [
                    ...post.commentsData,
                    {
                      id: response.data._id || Math.random(),
                      content: commentText,
                      author: {
                        id: currentUser?.id,
                        name: currentUser?.username,
                        avatar:
                          currentUser?.profilePic || "/default-avatar.png",
                      },
                      timestamp: new Date(),
                      likes: 0,
                      isLikedByUser: false,
                      replies: [],
                    },
                  ],
                }
              : post
          )
        );
      }
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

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
        {posts.length === 0 ? (
          <div className="text-center text-dark-400 mt-8">
            <p>No posts yet. Be the first to share!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id}>
              <Post
                post={post}
                currentUser={currentUser}
                onLike={(id, liked) => handleLike(id, liked)}
                onSave={(id, saved) => handleSave(id, saved)}
                onDelete={(id) => handleDelete(id)}
                onComment={(id) =>
                  setSelectedPostId(selectedPostId === id ? null : id)
                }
              />
              {selectedPostId === post.id && (
                <Comments
                  postId={post.id}
                  comments={post.commentsData || []}
                  currentUser={{
                    id: currentUser?.id,
                    avatar: currentUser?.profilePic || "/default-avatar.png",
                    name: currentUser?.username,
                  }}
                  onAddComment={(postId, text) =>
                    handleAddComment(postId, text)
                  }
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Home;
