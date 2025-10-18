import React from 'react';
import { Link } from 'react-router-dom';

const VideoCard = ({ video }) => {
  const formatViews = (views) => {
    if (views >= 1000000) {
      return (views / 1000000).toFixed(1) + 'M';
    } else if (views >= 1000) {
      return (views / 1000).toFixed(1) + 'K';
    }
    return views;
  };

  const formatTime = (date) => {
    const now = new Date();
    const videoDate = new Date(date);
    const diffInSeconds = Math.floor((now - videoDate) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return Math.floor(diffInSeconds / 60) + ' minutes ago';
    if (diffInSeconds < 86400) return Math.floor(diffInSeconds / 3600) + ' hours ago';
    if (diffInSeconds < 2592000) return Math.floor(diffInSeconds / 86400) + ' days ago';
    if (diffInSeconds < 31536000) return Math.floor(diffInSeconds / 2592000) + ' months ago';
    return Math.floor(diffInSeconds / 31536000) + ' years ago';
  };

  return (
    <Link to={`/video/${video._id}`} className="block hover:scale-105 transition-transform duration-300">
      <div className="aero-effect rounded-lg overflow-hidden hover:glow cursor-pointer">
        <div className="relative">
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="w-full h-48 object-cover"
          />
          <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-sm">
            {/* Duration would go here */}
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-white mb-2 line-clamp-2">
            {video.title}
          </h3>
          <div className="flex items-center space-x-3 text-sm text-gray-300">
            <Link 
              to={`/channel/${video.owner._id}`}
              className="hover:text-primary-purple transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              {video.owner.channelName}
            </Link>
            <span>{formatViews(video.views)} views</span>
            <span>{formatTime(video.createdAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default VideoCard;