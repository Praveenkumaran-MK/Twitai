import React, { useState } from "react";

const Comment = ({
  comment,
  currentUser,
  onLikeComment,
  onEditComment,
  onDeleteComment,
  onReplyComment,
  level = 0,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [showReplies, setShowReplies] = useState(true);
  const [isLiked, setIsLiked] = useState(comment.isLikedByUser || false);
  const [likeCount, setLikeCount] = useState(comment.likes || 0);

  const isCommentOwner = currentUser?.id === comment.author.id;
  const canEdit =
    isCommentOwner ||
    currentUser?.role === "admin" ||
    currentUser?.role === "editor";
  const canDelete = isCommentOwner || currentUser?.role === "admin";
  const canReply = level < 3 && currentUser?.role !== "banned";

  const handleLike = () => {
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    setLikeCount((prev) => (newLikedState ? prev + 1 : prev - 1));

    if (onLikeComment) {
      onLikeComment(comment.id, newLikedState);
    }
  };

  const handleEditClick = () => {
    setShowMenu(false);
    setIsEditing(true);
  };

  const handleEditSave = () => {
    if (editText.trim()) {
      if (onEditComment) {
        onEditComment(comment.id, editText);
      }
      setIsEditing(false);
    }
  };

  const handleEditCancel = () => {
    setEditText(comment.content);
    setIsEditing(false);
  };

  const handleDelete = () => {
    setShowMenu(false);
    if (window.confirm("Delete this comment?")) {
      if (onDeleteComment) {
        onDeleteComment(comment.id);
      }
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div style={{ marginLeft: `${level * 16}px` }}>
      <div className="flex gap-3 mb-4">
        <img
          src={comment.author.avatar}
          alt={comment.author.name}
          className="w-9 h-9 rounded-full object-cover"
        />

        <div className="flex-1">
          <div className="bg-dark-800 rounded-lg p-3 mb-2">
            <div className="flex justify-between items-center mb-1">
              <p className="text-white font-semibold text-sm">
                {comment.author.name}
              </p>

              {(canEdit || canDelete) && !isEditing && (
                <div className="relative">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="text-dark-400 hover:text-white text-lg transition-colors"
                  >
                    ⋯
                  </button>
                  {showMenu && (
                    <div className="absolute right-0 top-6 bg-dark-700 rounded-lg border border-dark-600 shadow-lg z-10 min-w-32">
                      {canEdit && (
                        <button
                          onClick={handleEditClick}
                          className="w-full text-left px-3 py-2 text-dark-300 hover:text-white hover:bg-dark-600 transition-colors text-xs"
                        >
                          ✏️ Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={handleDelete}
                          className="w-full text-left px-3 py-2 text-red-400 hover:text-red-300 hover:bg-dark-600 transition-colors text-xs"
                        >
                          🗑️ Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {isEditing ? (
              <div>
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="input-dark w-full mb-2 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleEditSave}
                    className="gradient-btn px-3 py-1 text-xs font-semibold"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleEditCancel}
                    className="px-3 py-1 text-xs text-dark-400 hover:text-white rounded transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-dark-100 text-sm">{comment.content}</p>
            )}
          </div>

          {/* Comment Actions */}
          <div className="flex items-center gap-4 mt-1 ml-2 text-xs text-dark-400">
            <span>{formatTime(comment.timestamp)}</span>

            <button
              onClick={handleLike}
              className={`hover:text-white transition-colors ${
                isLiked ? "text-purple-500" : ""
              }`}
            >
              {isLiked ? "👍" : "👌"} {likeCount > 0 && likeCount}
            </button>

            {canReply && (
              <button
                onClick={() => setIsReplying(!isReplying)}
                className="hover:text-white transition-colors"
              >
                ↩️ Reply
              </button>
            )}
          </div>

          {/* Reply Input */}
          {isReplying && (
            <div className="mt-3 flex gap-2">
              <img
                src={currentUser?.avatar}
                alt="Your avatar"
                className="w-7 h-7 rounded-full object-cover"
              />
              <div className="flex-1">
                <textarea
                  placeholder="Write a reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="input-dark w-full text-sm mb-2"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (replyText.trim()) {
                        if (onReplyComment) {
                          onReplyComment(comment.id, replyText);
                        }
                        setReplyText("");
                        setIsReplying(false);
                      }
                    }}
                    disabled={!replyText.trim()}
                    className="gradient-btn px-3 py-1 text-xs font-semibold disabled:opacity-50"
                  >
                    Reply
                  </button>
                  <button
                    onClick={() => {
                      setIsReplying(false);
                      setReplyText("");
                    }}
                    className="px-3 py-1 text-xs text-dark-400 hover:text-white rounded transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Nested Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-3">
              {comment.replies.length > 1 && (
                <button
                  onClick={() => setShowReplies(!showReplies)}
                  className="text-xs text-purple-600 hover:text-purple-400 mb-2 transition-colors"
                >
                  {showReplies ? "−" : "+"} {comment.replies.length}{" "}
                  {comment.replies.length === 1 ? "reply" : "replies"}
                </button>
              )}
              {showReplies && (
                <div>
                  {comment.replies.map((reply) => (
                    <Comment
                      key={reply.id}
                      comment={reply}
                      currentUser={currentUser}
                      onLikeComment={onLikeComment}
                      onEditComment={onEditComment}
                      onDeleteComment={onDeleteComment}
                      onReplyComment={onReplyComment}
                      level={level + 1}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Comments = ({
  postId,
  comments = [],
  currentUser,
  onAddComment,
  onLikeComment,
  onEditComment,
  onDeleteComment,
  onReplyComment,
}) => {
  const [newComment, setNewComment] = useState("");
  const [showComments, setShowComments] = useState(false);

  const handleAddComment = () => {
    if (newComment.trim()) {
      if (onAddComment) {
        onAddComment(postId, newComment);
      }
      setNewComment("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAddComment();
    }
  };

  return (
    <div>
      {/* Show/Hide Comments Button */}
      {comments.length > 0 && (
        <button
          onClick={() => setShowComments(!showComments)}
          className="w-full text-left text-dark-400 hover:text-white hover:bg-dark-700 p-4 transition-colors text-sm"
        >
          {showComments ? "Hide" : "View"} {comments.length}{" "}
          {comments.length === 1 ? "comment" : "comments"}
        </button>
      )}

      {(showComments || comments.length === 0) && (
        <>
          {/* Comments List */}
          {comments.length > 0 && (
            <div className="p-4 pt-2">
              {comments.map((comment) => (
                <Comment
                  key={comment.id}
                  comment={comment}
                  currentUser={currentUser}
                  onLikeComment={onLikeComment}
                  onEditComment={onEditComment}
                  onDeleteComment={onDeleteComment}
                  onReplyComment={onReplyComment}
                  level={0}
                />
              ))}
            </div>
          )}

          {/* Add Comment Input */}
          {currentUser?.role !== "banned" && (
            <>
              {comments.length > 0 && (
                <div className="border-t border-dark-700"></div>
              )}
              <div className="p-4 flex gap-3">
                <img
                  src={currentUser?.avatar}
                  alt={currentUser?.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="flex-1">
                  <textarea
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="input-dark w-full text-sm mb-2"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="gradient-btn px-4 py-2 text-sm font-semibold disabled:opacity-50"
                    >
                      💬 Comment
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Comments;
