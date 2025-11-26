// API service for backend communication
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export const apiCall = async (
  endpoint,
  method = "GET",
  data = null,
  token = null
) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "API Error");
    }

    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Auth APIs
export const authAPI = {
  register: (username, email, password) =>
    apiCall("/users/register", "POST", { username, email, password }),

  login: (email, password) =>
    apiCall("/users/login", "POST", { email, password }),

  verifyEmail: (token) => apiCall(`/users/verify/${token}`, "GET"),

  getProfile: (token) => apiCall("/users/profile", "GET", null, token),
};

// Posts APIs
export const postsAPI = {
  getAllPosts: (token) => apiCall("/posts", "GET", null, token),

  createPost: (caption, imageUrl, token) =>
    apiCall("/posts", "POST", { caption, imageUrl }, token),

  getPostById: (postId, token) =>
    apiCall(`/posts/${postId}`, "GET", null, token),

  updatePost: (postId, caption, imageUrl, token) =>
    apiCall(`/posts/${postId}`, "PUT", { caption, imageUrl }, token),

  deletePost: (postId, token) =>
    apiCall(`/posts/${postId}`, "DELETE", null, token),

  likePost: (postId, token) =>
    apiCall(`/posts/${postId}/like`, "POST", {}, token),

  unlikePost: (postId, token) =>
    apiCall(`/posts/${postId}/unlike`, "POST", {}, token),

  savePost: (postId, token) =>
    apiCall(`/posts/${postId}/save`, "POST", {}, token),

  unsavePost: (postId, token) =>
    apiCall(`/posts/${postId}/unsave`, "POST", {}, token),
};

// Comments APIs
export const commentsAPI = {
  getComments: (postId, token) =>
    apiCall(`/comments/${postId}`, "GET", null, token),

  addComment: (postId, text, token) =>
    apiCall(`/comments/${postId}`, "POST", { text }, token),
};

// Feed APIs
export const feedAPI = {
  getFeed: (token) => apiCall("/feeds", "GET", null, token),
};
