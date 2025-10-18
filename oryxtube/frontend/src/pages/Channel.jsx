import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import VideoCard from '../components/Video/VideoCard';
import SubscribeButton from '../components/Channel/SubscribeButton';

const Channel = () => {
  const { id } = useParams();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('videos');

  useEffect(() => {
    fetchChannelData();
  }, [id]);

  const fetchChannelData = async () => {
    try {
      const response = await axios.get(`/api/channel/${id}`);
      setChannel(response.data.data.channel);
      setVideos(response.data.data.videos);
    } catch (error) {
      console.error('Error fetching channel data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="flex items-center space-x-6 mb-8">
            <div className="w-24 h-24 bg-gray-700 rounded-full"></div>
            <div>
              <div className="bg-gray-600 h-8 rounded w-48 mb-2"></div>
              <div className="bg-gray-600 h-4 rounded w-32"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Channel Not Found</h2>
        <p className="text-gray-400">The channel you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Channel Header */}
      <div className="aero-effect rounded-lg p-8 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <img
              src={channel.profilePicture || '/default-avatar.png'}
              alt={channel.channelName}
              className="w-24 h-24 rounded-full"
            />
            <div>
              <h1 className="text-3xl font-bold text-white">{channel.channelName}</h1>
              <p className="text-gray-400 mt-1">@{channel.username}</p>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-400">
                <span>{channel.subscriberCount?.toLocaleString()} subscribers</span>
                <span>{channel.totalVideos} videos</span>
                <span>{channel.totalViews?.toLocaleString()} views</span>
              </div>
              {channel.channelDescription && (
                <p className="text-white mt-3 max-w-2xl">{channel.channelDescription}</p>
              )}
            </div>
          </div>
          
          <SubscribeButton 
            channelId={channel._id}
            initialSubscriberCount={channel.subscriberCount || 0}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 glass-effect rounded-lg p-1 w-fit">
        <button
          onClick={() => setActiveTab('videos')}
          className={`px-6 py-2 rounded-md transition-colors ${
            activeTab === 'videos'
              ? 'bg-primary-purple text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Videos
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-6 py-2 rounded-md transition-colors ${
            activeTab === 'about'
              ? 'bg-primary-purple text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          About
        </button>
      </div>

      {/* Content */}
      {activeTab === 'videos' && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Uploaded Videos</h2>
          {videos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {videos.map(video => (
                <VideoCard key={video._id} video={video} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No videos uploaded yet.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'about' && (
        <div className="aero-effect rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-4">About</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-white font-semibold">Channel Statistics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary-purple">{channel.totalVideos}</p>
                  <p className="text-gray-400">Videos</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary-purple">{channel.subscriberCount?.toLocaleString()}</p>
                  <p className="text-gray-400">Subscribers</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary-purple">{channel.totalViews?.toLocaleString()}</p>
                  <p className="text-gray-400">Views</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary-purple">
                    {new Date(channel.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-gray-400">Joined</p>
                </div>
              </div>
            </div>
            
            {channel.channelDescription && (
              <div>
                <h3 className="text-white font-semibold">Description</h3>
                <p className="text-gray-300 mt-2">{channel.channelDescription}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Channel;