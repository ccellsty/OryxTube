import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';

const VideoModeration = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moderating, setModerating] = useState(null);
  const [moderationNote, setModerationNote] = useState('');

  const status = searchParams.get('status') || 'pending';

  useEffect(() => {
    fetchVideos();
  }, [status]);

  const fetchVideos = async () => {
    try {
      const response = await axios.get(`/api/admin/videos/moderation?status=${status}`);
      setVideos(response.data.data.videos);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const moderateVideo = async (videoId, action) => {
    setModerating(videoId);
    try {
      await axios.post(`/api/admin/videos/${videoId}/moderate`, {
        action,
        note: moderationNote
      });
      
      setVideos(videos.filter(video => video._id !== videoId));
      setModerationNote('');
    } catch (error) {
      console.error('Error moderating video:', error);
    } finally {
      setModerating(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-500';
      case 'flagged': return 'bg-red-500/20 text-red-500';
      case 'approved': return 'bg-green-500/20 text-green-500';
      default: return 'bg-gray-500/20 text-gray-500';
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Video Moderation</h1>
          <p className="text-gray-400">Review and moderate uploaded videos</p>
        </div>
        
        <div className="flex space-x-2">
          {['pending', 'flagged', 'approved'].map((s) => (
            <button
              key={s}
              onClick={() => setSearchParams({ status: s })}
              className={`px-4 py-2 rounded-full capitalize ${
                status === s
                  ? 'bg-primary-purple text-white'
                  : 'glass-effect text-gray-300 hover:text-white'
              }`}
            >
              {s} ({videos.length})
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {videos.map((video) => (
          <div key={video._id} className="aero-effect rounded-lg p-6">
            <div className="flex space-x-4">
              {/* Thumbnail */}
              <div className="flex-shrink-0">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-48 h-32 object-cover rounded-lg"
                />
              </div>

              {/* Video Info */}
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-2">
                  {video.title}
                </h3>
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                  {video.description}
                </p>
                
                <div className="flex items-center space-x-4 text-sm text-gray-300">
                  <span>By: {video.owner?.channelName}</span>
                  <span>Views: {video.views}</span>
                  <span>Uploaded: {new Date(video.createdAt).toLocaleDateString()}</span>
                  <span className={`px-2 py-1 rounded ${getStatusColor(video.moderationStatus)}`}>
                    {video.moderationStatus}
                  </span>
                </div>

                {/* Flags */}
                {video.flaggedBy.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-400 mb-1">Flags:</p>
                    <div className="space-y-1">
                      {video.flaggedBy.slice(0, 3).map((flag, index) => (
                        <div key={index} className="text-sm text-red-400">
                          • {flag.reason}
                        </div>
                      ))}
                      {video.flaggedBy.length > 3 && (
                        <div className="text-sm text-gray-500">
                          +{video.flaggedBy.length - 3} more flags
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Moderation Actions */}
                <div className="mt-4 flex items-center space-x-3">
                  <textarea
                    placeholder="Add moderation note (optional)"
                    value={moderationNote}
                    onChange={(e) => setModerationNote(e.target.value)}
                    className="flex-1 bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-purple"
                    rows="2"
                  />
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => moderateVideo(video._id, 'approved')}
                      disabled={moderating === video._id}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors disabled:opacity-50"
                    >
                      {moderating === video._id ? '...' : 'Approve'}
                    </button>
                    
                    <button
                      onClick={() => moderateVideo(video._id, 'removed')}
                      disabled={moderating === video._id}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:opacity-50"
                    >
                      {moderating === video._id ? '...' : 'Remove'}
                    </button>

                    <button
                      onClick={() => moderateVideo(video._id, 'ageRestricted')}
                      disabled={moderating === video._id}
                      className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded transition-colors disabled:opacity-50"
                    >
                      {moderating === video._id ? '...' : 'Age Restrict'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {videos.length === 0 && (
          <div className="aero-effect rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No videos to moderate
            </h3>
            <p className="text-gray-400">
              All {status} videos have been reviewed. Great job!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoModeration;