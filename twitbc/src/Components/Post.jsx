import React, { useState } from "react";

const Post = ({
  post,
  currentUser,
  onLike,
  onSave,
  onEdit,
  onDelete,
  onRepost,
  onComment,
}) => {
  const [isLiked, setIsLiked] = useState(post.isLikedByUser || false);
  const [isSaved, setIsSaved] = useState(post.isSavedByUser || false);
  const [likeCount, setLikeCount] = useState(post.likes || 0);
  const [showMenu, setShowMenu] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Determine user privileges
  const isPostOwner = currentUser?.id === post.author.id;
  const canEdit =
    isPostOwner ||
    currentUser?.role === "admin" ||
    currentUser?.role === "editor";
  const canDelete = isPostOwner || currentUser?.role === "admin";
  const canRepost = currentUser?.role !== "viewer";
  const canSave = true;
  const canLike = true;
  const canComment = currentUser?.role !== "banned";

  // Handle like
  const handleLike = async () => {
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    setLikeCount((prev) => (newLikedState ? prev + 1 : prev - 1));

    if (onLike) {
      await onLike(post.id, newLikedState);
    }
  };

  // Handle save
  const handleSave = async () => {
    const newSavedState = !isSaved;
    setIsSaved(newSavedState);

    if (onSave) {
      await onSave(post.id, newSavedState);
    }
  };

  // Handle edit
  const handleEdit = () => {
    setShowMenu(false);
    if (onEdit) {
      onEdit(post);
    }
  };

  // Handle delete
  const handleDeleteClick = () => {
    setShowMenu(false);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    setDeleteDialogOpen(false);
    if (onDelete) {
      onDelete(post.id);
    }
  };

  // Handle repost
  const handleRepost = () => {
    if (onRepost) {
      onRepost(post);
    }
  };

  // Handle comment
  const handleComment = () => {
    if (onComment) {
      onComment(post.id);
    }
  };

  // Format time
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <div className="card-dark mb-4 max-w-2xl">
        {/* Post Header */}
        <div className="p-4 border-b border-dark-700 flex items-start justify-between">
          <div className="flex gap-3">
            <img
              src={post.author.avatar || "/default-avatar.png"}
              alt={post.author.name}
              className="w-12 h-12 rounded-full object-cover border-2 border-dark-700"
            />
            <div>
              <p className="text-white font-semibold text-sm">
                {post.author.name}
              </p>
              <p className="text-dark-400 text-xs">
                {formatTime(post.timestamp)}
              </p>
            </div>
          </div>

          {/* More Options Menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-dark-400 hover:text-white text-xl transition-colors"
            >
              ⋯
            </button>
            {showMenu && (
              <div className="absolute right-0 top-8 bg-dark-800 rounded-lg border border-dark-700 shadow-lg z-10 min-w-40">
                {canEdit && (
                  <button
                    onClick={handleEdit}
                    className="w-full text-left px-4 py-2 text-dark-300 hover:text-white hover:bg-dark-700 transition-colors text-sm"
                  >
                    ✏️ Edit Post
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={handleDeleteClick}
                    className="w-full text-left px-4 py-2 text-red-400 hover:text-red-300 hover:bg-dark-700 transition-colors text-sm"
                  >
                    🗑️ Delete Post
                  </button>
                )}
                {!isPostOwner && (
                  <button
                    onClick={() => setShowMenu(false)}
                    className="w-full text-left px-4 py-2 text-dark-300 hover:text-white hover:bg-dark-700 transition-colors text-sm"
                  >
                    🚩 Report Post
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Post Content */}
        <div className="p-4">
          <p className="text-dark-100 mb-3 whitespace-pre-wrap break-words">
            {post.content}
          </p>

          {/* Hashtags */}
          {post.hashtags && post.hashtags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.hashtags.map((tag, index) => (
                <span
                  key={index}
                  className="bg-transparent border border-purple-600 text-purple-600 px-3 py-1 rounded-full text-xs cursor-pointer hover:bg-purple-600 hover:bg-opacity-20 transition-all"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Post Images */}
        {post.images && post.images.length > 0 && (
          <div className="px-4 pb-4">
            {post.images.length === 1 && (
              <img
                src={post.images[0]}
                alt="Post"
                className="w-full rounded-lg max-h-96 object-cover"
              />
            )}
            {post.images.length === 2 && (
              <div className="grid grid-cols-2 gap-2">
                {post.images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`Post ${i}`}
                    className="w-full rounded-lg h-48 object-cover"
                  />
                ))}
              </div>
            )}
            {post.images.length === 3 && (
              <div className="grid grid-cols-2 gap-2">
                <img
                  src={post.images[0]}
                  alt="Post 1"
                  className="w-full rounded-lg col-span-2 h-48 object-cover"
                />
                {post.images.slice(1).map((img, i) => (
                  <img
                    key={i + 1}
                    src={img}
                    alt={`Post ${i + 2}`}
                    className="w-full rounded-lg h-32 object-cover"
                  />
                ))}
              </div>
            )}
            {post.images.length >= 4 && (
              <div className="grid grid-cols-2 gap-2">
                {post.images.slice(0, 4).map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`Post ${i + 1}`}
                    className="w-full rounded-lg h-32 object-cover"
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Post Stats */}
        <div className="px-4 py-3 border-t border-b border-dark-700 text-sm text-dark-400">
          <div className="flex gap-4">
            <span className="cursor-pointer hover:text-white">
              {likeCount} likes
            </span>
            <span className="cursor-pointer hover:text-white">
              {post.comments || 0} comments
            </span>
            {post.reposts > 0 && (
              <span className="cursor-pointer hover:text-white">
                {post.reposts} reposts
              </span>
            )}
          </div>
        </div>

        {/* Post Actions */}
        <div className="flex justify-around px-2 py-3">
          {/* Like Button */}
          {canLike && (
            <button
              onClick={handleLike}
              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-colors ${
                isLiked
                  ? "text-purple-500 hover:bg-dark-700"
                  : "text-dark-400 hover:text-white hover:bg-dark-700"
              }`}
            >
              {isLiked ? "❤️" : "🤍"} {likeCount}
            </button>
          )}

          {/* Comment Button */}
          {canComment && (
            <button
              onClick={handleComment}
              className="flex-1 py-2 px-4 text-sm font-semibold text-dark-400 hover:text-white rounded-lg hover:bg-dark-700 transition-colors"
            >
              💬 {post.comments || 0}
            </button>
          )}

          {/* Repost Button */}
          {canRepost && (
            <button
              onClick={handleRepost}
              className="flex-1 py-2 px-4 text-sm font-semibold text-dark-400 hover:text-white rounded-lg hover:bg-dark-700 transition-colors"
            >
              🔄 {post.reposts > 0 ? post.reposts : ""}
            </button>
          )}

          {/* Save Button */}
          {canSave && (
            <button
              onClick={handleSave}
              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-colors ${
                isSaved
                  ? "text-purple-500 hover:bg-dark-700"
                  : "text-dark-400 hover:text-white hover:bg-dark-700"
              }`}
            >
              {isSaved ? "📌" : "📍"}
            </button>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-800 rounded-lg p-6 max-w-sm w-full border border-dark-700">
            <h3 className="text-white text-lg font-semibold mb-2">
              Delete Post?
            </h3>
            <p className="text-dark-300 text-sm mb-6">
              Are you sure you want to delete this post? This action cannot be
              undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteDialogOpen(false)}
                className="px-4 py-2 text-sm text-dark-400 hover:text-white rounded-lg hover:bg-dark-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-dark-700 rounded-lg transition-colors font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Post;
