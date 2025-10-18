import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CommentModeration = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moderating, setModerating] = useState(null);

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    try {
      const response = await axios.get('/api/admin/comments/moderation');
      setComments(response.data.data.comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const moderateComment = async (commentId, action) => {
    setModerating(commentId);
    try {
      await axios.post(`/api/admin/comments/${commentId}/moderate`, {
        action,
        reason: 'Moderated by admin'
      });
      
      setComments(comments.filter(comment => comment._id !== commentId));
    } catch (error) {
      console.error('Error moderating comment:', error);
    } finally {
      setModerating(null);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="aero-effect rounded-lg p-6 mb-4">
            <div className="bg-gray-600 h-4 rounded w-1/3 mb-2"></div>
            <div className="bg-gray-600 h-3 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Comment Moderation</h1>
        <p className="text-gray-400">Review and moderate user comments</p>
      </div>

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment._id} className="aero-effect rounded-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <img
                  src={comment.author?.profilePicture || '/default-avatar.png'}
                  alt={comment.author?.username}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="text-white font-medium">
                    {comment.author?.channelName || comment.author?.username}
                  </p>
                  <p className="text-gray-400 text-sm">
                    On video: {comment.video?.title}
                  </p>
                </div>
              </div>
              <span className="px-2 py-1 bg-red-500/20 text-red-500 rounded text-xs">
                Flagged
              </span>
            </div>

            <div className="bg-primary-black-light rounded-lg p-4 mb-4">
              <p className="text-white">{comment.content}</p>
            </div>

            <div className="text-sm text-gray-400 mb-4">
              Posted: {new Date(comment.createdAt).toLocaleString()}
            </div>

            {/* Flags */}
            {comment.flaggedBy.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-400 mb-2">Flags:</p>
                <div className="space-y-1">
                  {comment.flaggedBy.slice(0, 3).map((flag, index) => (
                    <div key={index} className="text-sm text-red-400">
                      • {flag.reason}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Moderation Actions */}
            <div className="flex space-x-3">
              <button
                onClick={() => moderateComment(comment._id, 'approved')}
                disabled={moderating === comment._id}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors disabled:opacity-50"
              >
                {moderating === comment._id ? '...' : 'Approve'}
              </button>
              
              <button
                onClick={() => moderateComment(comment._id, 'removed')}
                disabled={moderating === comment._id}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:opacity-50"
              >
                {moderating === comment._id ? '...' : 'Remove'}
              </button>
            </div>
          </div>
        ))}

        {comments.length === 0 && (
          <div className="aero-effect rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No comments to moderate
            </h3>
            <p className="text-gray-400">
              All flagged comments have been reviewed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentModeration;