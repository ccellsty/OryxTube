import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import SearchSuggestions from '../Search/SearchSuggestions';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowSuggestions(false);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 aero-effect border-b border-white/20">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-purple to-secondary-purple rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">O</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-purple to-secondary-purple bg-clip-text text-transparent">
              OryxTube
            </span>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search videos, channels..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="w-full px-4 py-2 rounded-full glass-effect border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-purple"
              />
              
              {showSuggestions && (
                <SearchSuggestions 
                  query={searchQuery}
                  onSelect={() => setShowSuggestions(false)}
                />
              )}
              
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-primary-purple hover:bg-secondary-purple text-white px-4 py-1 rounded-full transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  to="/upload"
                  className="bg-primary-purple hover:bg-secondary-purple text-white px-4 py-2 rounded-full transition-colors"
                >
                  Upload
                </Link>

                {/* Admin Link for moderators/admins */}
                {(user.role === 'admin' || user.role === 'moderator') && (
                  <Link
                    to="/admin"
                    className="px-4 py-2 rounded-full border border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-white transition-colors"
                  >
                    Admin
                  </Link>
                )}

                <div className="relative group">
                  <button className="flex items-center space-x-2 glass-effect px-3 py-2 rounded-full">
                    <img
                      src={user.profilePicture || '/default-avatar.png'}
                      alt={user.username}
                      className="w-8 h-8 rounded-full"
                    />
                    <span>{user.username}</span>
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 glass-effect rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <Link
                      to={`/channel/${user.id}`}
                      className="block px-4 py-2 hover:bg-white/10 rounded-t-lg"
                    >
                      Your Channel
                    </Link>
                    <Link
                      to="/upload"
                      className="block px-4 py-2 hover:bg-white/10"
                    >
                      Upload Video
                    </Link>
                    <button
                      onClick={logout}
                      className="block w-full text-left px-4 py-2 hover:bg-white/10 rounded-b-lg text-red-400"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full border border-primary-purple text-primary-purple hover:bg-primary-purple hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-full bg-primary-purple hover:bg-secondary-purple text-white transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;