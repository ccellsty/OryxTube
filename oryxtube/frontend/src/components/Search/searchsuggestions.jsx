import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const SearchSuggestions = ({ query, onSelect }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (query && query.length >= 2) {
      fetchSuggestions(query);
    } else {
      setSuggestions([]);
    }
  }, [query]);

  const fetchSuggestions = async (searchQuery) => {
    setIsLoading(true);
    try {
      const response = await axios.get(`/api/search/suggestions?q=${encodeURIComponent(searchQuery)}`);
      setSuggestions(response.data.data.suggestions);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === 'video') {
      navigate(`/search?q=${encodeURIComponent(suggestion.text)}&type=video`);
    } else if (suggestion.type === 'channel') {
      navigate(`/search?q=${encodeURIComponent(suggestion.text)}&type=channel`);
    }
    onSelect && onSelect();
  };

  if (!suggestions.length || !query) return null;

  return (
    <div className="absolute top-full left-0 right-0 mt-1 glass-effect rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto">
      {isLoading ? (
        <div className="p-4 text-center text-gray-300">Loading suggestions...</div>
      ) : (
        <div className="py-2">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full text-left px-4 py-2 hover:bg-white/10 transition-colors flex items-center space-x-3"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                suggestion.type === 'video' 
                  ? 'bg-primary-purple' 
                  : 'bg-secondary-purple'
              }`}>
                <span className="text-white text-sm">
                  {suggestion.type === 'video' ? 'V' : 'C'}
                </span>
              </div>
              <span className="text-white">{suggestion.text}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchSuggestions;