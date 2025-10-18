import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import VideoPlayer from '../components/Video/VideoPlayer';
import SubscribeButton from '../components/Channel/SubscribeButton';
import FlagButton from '../components/Video/FlagButton';
import PlaylistManager from '../components/Playlist/PlaylistManager';

const Video = () => {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPlaylistManager, setShowPlaylistManager] = useState(false);

  useEffect(() => {
    fetchVideo();
  }, [id]);

  const fetchVideo = async () => {
    try {
      const response = await axios.get(`/api/videos/${id}`);
      setVideo(response.data.data.video);
    } catch (error) {
      console.error('Error fetching video:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="bg-gray-700 h-96 rounded-lg mb-6"></div>
          <div className="bg-gray-600 h-8 rounded w-3/4 mb-4"></div>
          <div className="bg-gray-600 h-4 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Video Not Found</h2>
        <p className="text-gray-400">The video you're looking for doesn't exist or has been removed.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Video Content */}
        <div className="lg:col-span-3">
          <VideoPlayer video={video} qualities={video.qualities || []} />
          
          {/* Video Info */}
          <div className="aero-effect rounded-lg p-6 mt-6">
            <h1 className="text-2xl font-bold text-white mb-4">{video.title}</h1>
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <span className="text-gray-400">{video.views.toLocaleString()} views</span>
                <span className="text-gray-400">
                  {new Date(video.createdAt).toLocaleDateString()}
                </span>
                {video.ageRestricted && (
                  <span className="px-2 py-1 bg-red-500/20 text-red-500 rounded text-sm">
                    Age Restricted
                  </span>
                )}
              </div>
              
              <div className="flex items-center space-x-3">
                <FlagButton videoId={video._id} type="video" />
                <button
                  onClick={() => setShowPlaylistManager(true)}
                  className="px-4 py-2 glass-effect rounded-lg hover:bg-white/10 transition-colors"
                >
                  Save
                </button>
              </div>
            </div>

            {/* Channel Info */}
            <div className="flex items-center justify-between py-4 border-t border-b border-white/20">
              <div className="flex items-center space-x-4">
                <img
                  src={video.owner?.profilePicture || '/default-avatar.png'}
                  alt={video.owner?.channelName}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <h3 className="text-white font-semibold">
                    {video.owner?.channelName}
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {video.owner?.subscriberCount?.toLocaleString()} subscribers
                  </p>
                </div>
              </div>
              
              <SubscribeButton 
                channelId={video.owner?._id}
                initialSubscriberCount={video.owner?.subscriberCount || 0}
              />
            </div>

            {/* Video Description */}
            <div className="mt-4">
              <p className="text-white whitespace-pre-wrap">{video.description}</p>
            </div>
          </div>

          {/* Comments Section */}
          <div className="aero-effect rounded-lg p-6 mt-6">
            <h3 className="text-xl font-semibold text-white mb-4">
              Comments ({video.comments?.length || 0})
            </h3>
            
            {/* Add comment form would go here */}
            
            <div className="space-y-4">
              {video.comments?.map(comment => (
                <div key={comment._id} className="flex space-x-3 p-3 hover:bg-white/5 rounded-lg transition-colors">
                  <img
                    src={comment.author?.profilePicture || '/default-avatar.png'}
                    alt={comment.author?.username}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-white font-medium">
                        {comment.author?.channelName || comment.author?.username}
                      </span>
                      <span className="text-gray-400 text-sm">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-white">{comment.content}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <button className="text-gray-400 hover:text-white transition-colors">
                        Like ({comment.likes?.length || 0})
                      </button>
                      <button className="text-gray-400 hover:text-white transition-colors">
                        Reply
                      </button>
                      <FlagButton videoId={comment._id} type="comment" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {(!video.comments || video.comments.length === 0) && (
              <p className="text-gray-400 text-center py-4">No comments yet. Be the first to comment!</p>
            )}
          </div>
        </div>

        {/* Sidebar - Recommended Videos */}
        <div className="lg:col-span-1">
          <div className="aero-effect rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-4">Recommended Videos</h3>
            {/* Recommended videos would be populated here */}
            <div className="text-center py-8">
              <p className="text-gray-400">Recommended videos will appear here</p>
            </div>
          </div>
        </div>
      </div>

      {/* Playlist Manager Modal */}
      {showPlaylistManager && (
        <PlaylistManager 
          videoId={video._id}
          onClose={() => setShowPlaylistManager(false)}
        />
      )}
    </div>
  );
};

export default Video;