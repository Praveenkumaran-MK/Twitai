// ProfilePage.jsx - User profile
import React, { useState, useEffect } from "react";
import { postsAPI } from "../services/api";

const ProfilePage = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUserPosts = async () => {
      try {
        setLoading(true);
        const response = await postsAPI.getAllPosts(token);
        if (response.success) {
          // Filter posts by current user
          const filteredPosts = response.data.filter(
            (post) => post.author._id === currentUser?.id
          );
          setUserPosts(filteredPosts);
        }
      } catch (err) {
        console.error("Error fetching user posts:", err);
      } finally {
        setLoading(false);
      }
    };

    if (token && currentUser?.id) {
      fetchUserPosts();
    }
  }, [token, currentUser?.id]);

  const profileData = {
    name: currentUser?.username || "User",
    username: "@" + (currentUser?.username || "user"),
    bio: currentUser?.bio || "Welcome to my profile!",
    avatar:
      currentUser?.profilePic ||
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
    stats: {
      posts: userPosts.length,
      followers: "0",
      following: "0",
    },
    posts: userPosts.map((post) => post.imageUrl).filter(Boolean),
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 pb-20 flex items-center justify-center">
        <p className="text-dark-400">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900 pb-20">
      <div className="max-w-4xl mx-auto pt-4">
        <div className="flex gap-6 mb-6 items-start">
          <img
            src={profileData.avatar}
            alt="avatar"
            className="w-32 h-32 rounded-full object-cover"
          />
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-white mb-2">
              {profileData.name}
            </h2>
            <p className="text-dark-400 text-sm mb-3">{profileData.username}</p>
            <p className="text-dark-300 text-sm mb-4">{profileData.bio}</p>
            <div className="flex gap-12">
              {["posts", "followers", "following"].map((key) => (
                <div key={key}>
                  <p className="text-white font-bold text-xl">
                    {profileData.stats[key]}
                  </p>
                  <p className="text-dark-400 text-xs capitalize">{key}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {profileData.posts.length > 0 && (
          <>
            <div className="border-b border-dark-700 mb-4">
              <div className="flex gap-8">
                {["Posts"].map((tab, index) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(index)}
                    className={`pb-3 px-2 font-semibold text-sm relative transition-colors ${
                      activeTab === index
                        ? "text-white"
                        : "text-dark-400 hover:text-white"
                    }`}
                  >
                    {tab}
                    {activeTab === index && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 to-pink-500"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-1">
              {profileData.posts.map((post, i) => (
                <div
                  key={i}
                  className="aspect-square bg-cover bg-center rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ backgroundImage: `url(${post})` }}
                ></div>
              ))}
            </div>
          </>
        )}

        {profileData.posts.length === 0 && (
          <div className="text-center text-dark-400 mt-8">
            <p>No posts yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
