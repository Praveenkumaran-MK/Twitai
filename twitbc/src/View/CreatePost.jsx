import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { postsAPI } from "../services/api";

const CreatePost = ({ currentUser }) => {
  const navigate = useNavigate();
  const [textContent, setTextContent] = useState("");
  const [selectedImages, setSelectedImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [postMode, setPostMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const maxChars = 280;
  const token = localStorage.getItem("token");

  const handleTextChange = (e) => {
    const text = e.target.value;
    if (text.length <= maxChars) {
      setTextContent(text);
      if (text.trim() && !postMode) setPostMode("text");
    }
  };

  const handleFiles = (files) => {
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (imageFiles.length + selectedImages.length > 1) {
      alert("Currently supporting 1 image per post");
      return;
    }

    const newImages = imageFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedImages([...selectedImages, ...newImages]);
    if (!postMode) setPostMode("image");
  };

  const handleRemoveImage = (index) => {
    const newImages = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(newImages);
    if (newImages.length === 0 && textContent.trim() === "") {
      setPostMode(null);
    }
  };

  const isValidPost =
    (textContent.trim() && !selectedImages.length) ||
    (!textContent.trim() && selectedImages.length > 0);

  const handlePost = async () => {
    if (!isValidPost) return;

    setLoading(true);
    setError(null);

    try {
      let imageUrl = "";

      // If there's an image, convert to base64
      if (selectedImages.length > 0) {
        const file = selectedImages[0].file;
        imageUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        });
      }

      const response = await postsAPI.createPost(textContent, imageUrl, token);

      if (response.success) {
        setTextContent("");
        setSelectedImages([]);
        setPostMode(null);
        alert("Post created successfully!");
        navigate("/");
      } else {
        setError(response.error || "Failed to create post");
      }
    } catch (err) {
      setError("Error creating post: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setTextContent("");
    setSelectedImages([]);
    setPostMode(null);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-dark-900 pb-8">
      {/* Simple Header - No NavBar at bottom for CreatePost */}
      <div className="bg-dark-800 border-b border-dark-700 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-6 flex items-center justify-between h-16">
          <h1 className="text-xl font-bold text-white">Create Post</h1>
          <button
            onClick={handleCancel}
            className="text-dark-400 hover:text-white text-2xl transition-colors"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="card-dark p-8 mb-12">
          {/* User Info */}
          <div className="flex gap-4 mb-8 items-center">
            <div className="w-14 h-14 rounded-full bg-purple-600 border-2 border-dark-700 flex items-center justify-center text-white font-bold">
              {currentUser?.username?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <p className="text-base font-semibold text-white">
                {currentUser?.username || "User"}
              </p>
              <p className="text-sm text-dark-400">
                @{currentUser?.email?.split("@")[0] || "username"}
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-900 border border-red-700 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          {/* Text Input */}
          <div className="mb-6">
            <label className="text-sm text-dark-300 font-medium block mb-3">
              What's on your mind?
            </label>
            <textarea
              value={textContent}
              onChange={handleTextChange}
              disabled={postMode === "image" || loading}
              placeholder="Share your thoughts..."
              className={`w-full p-4 bg-dark-900 text-white border-2 border-dark-700 rounded-lg font-inherit text-base min-h-36 resize-vertical focus:border-purple-600 focus:outline-none transition-colors ${
                postMode === "image" || loading
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            />
            <div className="text-right mt-2">
              <span
                className={`text-xs font-medium ${
                  textContent.length >= maxChars * 0.9
                    ? "text-red-500"
                    : "text-dark-400"
                }`}
              >
                {textContent.length}/{maxChars}
              </span>
            </div>
          </div>

          {/* Separator */}
          <div className="flex items-center gap-6 my-8">
            <div className="flex-1 h-px bg-dark-700"></div>
            <p className="text-dark-400 font-semibold text-sm">OR</p>
            <div className="flex-1 h-px bg-dark-700"></div>
          </div>

          {/* Image Upload */}
          <div className="mb-6">
            <label className="text-sm text-dark-300 font-medium block mb-3">
              Upload an Image
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              onClick={() =>
                !postMode || postMode === "image"
                  ? fileInputRef.current?.click()
                  : null
              }
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
                isDragging
                  ? "border-purple-600 bg-dark-800"
                  : "border-dark-700 hover:border-purple-600 hover:bg-dark-800"
              }`}
            >
              <div className="text-5xl mb-4">🖼️</div>
              <p className="text-base font-semibold text-white mb-2">
                Upload an Image
              </p>
              <p className="text-sm text-dark-400">
                Drag & drop or click to upload
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple={false}
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
                disabled={loading}
              />
            </div>
          </div>

          {/* Selected Images */}
          {selectedImages.length > 0 && (
            <div className="mb-6">
              <p className="text-sm text-dark-300 font-medium mb-4">
                Selected Image
              </p>
              <div className="grid grid-cols-1 gap-4">
                {selectedImages.map((img, i) => (
                  <div
                    key={i}
                    className="relative aspect-video rounded-lg overflow-hidden border-2 border-dark-700"
                  >
                    <img
                      src={img.preview}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => handleRemoveImage(i)}
                      disabled={loading}
                      className="absolute top-1 right-1 bg-black/50 text-white border-0 rounded-full w-7 h-7 cursor-pointer text-lg hover:bg-black/70 flex items-center justify-center disabled:opacity-50"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warning */}
          <div className="bg-dark-800 border border-dark-700 rounded-lg p-4 mb-6">
            <p className="text-dark-300 m-0">
              ⚠️{" "}
              <span className="font-semibold">
                Please add text or an image to your post, but not both.
              </span>
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 justify-end">
            <button
              onClick={handleCancel}
              disabled={loading}
              className="text-dark-400 border border-dark-700 bg-transparent px-8 py-2 rounded-lg cursor-pointer font-semibold text-sm hover:border-purple-600 hover:bg-dark-700 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handlePost}
              disabled={!isValidPost || loading}
              className={`px-8 py-2 rounded-lg font-semibold text-sm transition-all ${
                isValidPost && !loading
                  ? "gradient-btn cursor-pointer"
                  : "bg-dark-700 text-white cursor-not-allowed opacity-60"
              }`}
            >
              {loading ? "Posting..." : "Post"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
