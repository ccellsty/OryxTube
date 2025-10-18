import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import VideoCard from '../components/Video/VideoCard';
import AdvancedSearch from '../components/Search/AdvancedSearch';

const Search = () => {
  const [searchParams] = useSearchParams();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  const searchQuery = searchParams.get('q');
  const type = searchParams.get('type') || 'video';

  useEffect(() => {
    performSearch();
  }, [searchParams]);

  const performSearch = async () => {
    if (!searchQuery) return;

    setLoading(true);
    try {
      const response = await axios.get('/api/search', {
        params: Object.fromEntries(searchParams)
      });
      setResults(response.data.data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!searchQuery) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Search OryxTube</h2>
        <p className="text-gray-400">Enter a search term to find videos, channels, and playlists.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <AdvancedSearch />
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">
          Search Results for "{searchQuery}"
        </h1>
        <p className="text-gray-400">
          {results?.pagination?.total || 0} {type === 'video' ? 'videos' : type === 'channel' ? 'channels' : 'playlists'} found
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="aero-effect rounded-lg overflow-hidden animate-pulse">
              <div className="bg-gray-700 h-48"></div>
              <div className="p-4">
                <div className="bg-gray-600 h-4 rounded mb-2"></div>
                <div className="bg-gray-600 h-3 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : results && results.type === 'video' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {results.videos.map(video => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      ) : results && results.type === 'channel' ? (
        <div className="space-y-4">
          {results.channels.map(channel => (
            <div key={channel._id} className="aero-effect rounded-lg p-6">
              <div className="flex items-center space-x-4">
                <img
                  src={channel.profilePicture || '/default-avatar.png'}
                  alt={channel.channelName}
                  className="w-16 h-16 rounded-full"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-white">{channel.channelName}</h3>
                  <p className="text-gray-400">@{channel.username}</p>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-400">
                    <span>{channel.subscriberCount?.toLocaleString()} subscribers</span>
                    <span>{channel.totalVideos} videos</span>
                  </div>
                </div>
                <a
                  href={`/channel/${channel._id}`}
                  className="px-4 py-2 bg-primary-purple hover:bg-secondary-purple text-white rounded transition-colors"
                >
                  Visit Channel
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : results && results.type === 'playlist' ? (
        <div className="space-y-4">
          {results.playlists.map(playlist => (
            <div key={playlist._id} className="aero-effect rounded-lg p-6">
              <div className="flex items-center space-x-4">
                <div className="w-32 h-18 bg-primary-purple/20 rounded flex items-center justify-center">
                  <span className="text-primary-purple text-2xl">🎵</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-white">{playlist.title}</h3>
                  <p className="text-gray-400">by {playlist.owner.channelName}</p>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-400">
                    <span>{playlist.videoCount} videos</span>
                    <span>{playlist.visibility}</span>
                  </div>
                </div>
                <a
                  href={`/playlist/${playlist._id}`}
                  className="px-4 py-2 bg-primary-purple hover:bg-secondary-purple text-white rounded transition-colors"
                >
                  View Playlist
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No results found for "{searchQuery}"</p>
        </div>
      )}

      {/* Pagination */}
      {results?.pagination && results.pagination.pages > 1 && (
        <div className="flex justify-center mt-8">
          <div className="flex space-x-2">
            {Array.from({ length: results.pagination.pages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                className={`px-4 py-2 rounded ${
                  page === results.pagination.current
                    ? 'bg-primary-purple text-white'
                    : 'glass-effect text-gray-300 hover:text-white'
                }`}
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('page', page);
                  window.location.search = newParams.toString();
                }}
              >
                {page}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;