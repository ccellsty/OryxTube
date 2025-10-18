import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PlaylistManager = ({ videoId, onClose }) => {
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUserPlaylists();
  }, []);

  const fetchUserPlaylists = async () => {
    try {
      const response = await axios.get('/api/playlists/my-playlists');
      setPlaylists(response.data.data.playlists);
    } catch (error) {
      console.error('Error fetching playlists:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createPlaylist = async () => {
    if (!newPlaylistTitle.trim()) return;

    setIsCreating(true);
    try {
      const response = await axios.post('/api/playlists', {
        title: newPlaylistTitle,
        visibility: 'private'
      });
      setPlaylists([...playlists, response.data.data.playlist]);
      setNewPlaylistTitle('');
    } catch (error) {
      console.error('Error creating playlist:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const toggleVideoInPlaylist = async (playlistId, isInPlaylist) => {
    try {
      if (isInPlaylist) {
        await axios.delete(`/api/playlists/${playlistId}/videos/${videoId}`);
      } else {
        await axios.post(`/api/playlists/${playlistId}/videos`, { videoId });
      }
      
      setPlaylists(playlists.map(playlist => {
        if (playlist._id === playlistId) {
          const videoExists = playlist.videos.some(v => v.video._id === videoId);
          if (videoExists) {
            return {
              ...playlist,
              videos: playlist.videos.filter(v => v.video._id !== videoId),
              videoCount: playlist.videoCount - 1
            };
          } else {
            return {
              ...playlist,
              videos: [...playlist.videos, { video: { _id: videoId } }],
              videoCount: playlist.videoCount + 1
            };
          }
        }
        return playlist;
      }));
    } catch (error) {
      console.error('Error updating playlist:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="aero-effect p-6 rounded-lg w-96">
          <div className="text-center">Loading playlists...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="aero-effect p-6 rounded-lg w-96 max-h-96 overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Save to Playlist</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            ✕
          </button>
        </div>

        {/* Create new playlist */}
        <div className="mb-4">
          <div className="flex space-x-2">
            <input
              type="text"
              placeholder="New playlist name"
              value={newPlaylistTitle}
              onChange={(e) => setNewPlaylistTitle(e.target.value)}
              className="flex-1 bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
            />
            <button
              onClick={createPlaylist}
              disabled={isCreating || !newPlaylistTitle.trim()}
              className="bg-primary-purple hover:bg-secondary-purple text-white px-4 py-2 rounded transition-colors disabled:opacity-50"
            >
              Create
            </button>
          </div>
        </div>

        {/* Playlist list */}
        <div className="space-y-2">
          {playlists.map(playlist => {
            const isInPlaylist = playlist.videos.some(v => v.video._id === videoId);
            return (
              <div
                key={playlist._id}
                className="flex items-center justify-between p-3 hover:bg-white/10 rounded transition-colors"
              >
                <div>
                  <div className="font-medium">{playlist.title}</div>
                  <div className="text-sm text-gray-400">
                    {playlist.videoCount} videos • {playlist.visibility}
                  </div>
                </div>
                <button
                  onClick={() => toggleVideoInPlaylist(playlist._id, isInPlaylist)}
                  className={`px-3 py-1 rounded text-sm ${
                    isInPlaylist
                      ? 'bg-gray-600 text-white'
                      : 'bg-primary-purple text-white'
                  }`}
                >
                  {isInPlaylist ? 'Added' : 'Add'}
                </button>
              </div>
            );
          })}
        </div>

        {playlists.length === 0 && (
          <div className="text-center text-gray-400 py-4">
            No playlists yet. Create one above!
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaylistManager;