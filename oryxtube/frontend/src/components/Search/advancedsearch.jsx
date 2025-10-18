import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdvancedSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    type: searchParams.get('type') || 'video',
    category: searchParams.get('category') || '',
    duration: searchParams.get('duration') || '',
    uploadDate: searchParams.get('uploadDate') || '',
    sort: searchParams.get('sort') || 'relevance'
  });
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    popularTags: []
  });

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  const fetchFilterOptions = async () => {
    try {
      const response = await axios.get('/api/search/filters');
      setFilterOptions(response.data.data);
    } catch (error) {
      console.error('Error fetching filter options:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({
      q: '',
      type: 'video',
      category: '',
      duration: '',
      uploadDate: '',
      sort: 'relevance'
    });
    setSearchParams({});
  };

  return (
    <div className="glass-effect p-6 mb-6">
      <div className="flex flex-wrap gap-4 items-center">
        {/* Search Type */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Search Type
          </label>
          <select
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
          >
            <option value="video">Videos</option>
            <option value="channel">Channels</option>
            <option value="playlist">Playlists</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
          >
            <option value="">All Categories</option>
            {filterOptions.categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Duration
          </label>
          <select
            value={filters.duration}
            onChange={(e) => handleFilterChange('duration', e.target.value)}
            className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
          >
            <option value="">Any Duration</option>
            <option value="short">Short (&lt; 4 min)</option>
            <option value="medium">Medium (4-20 min)</option>
            <option value="long">Long (&gt; 20 min)</option>
          </select>
        </div>

        {/* Upload Date */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Upload Date
          </label>
          <select
            value={filters.uploadDate}
            onChange={(e) => handleFilterChange('uploadDate', e.target.value)}
            className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
          >
            <option value="">Any Time</option>
            <option value="hour">Last hour</option>
            <option value="day">Last 24 hours</option>
            <option value="week">Last week</option>
            <option value="month">Last month</option>
            <option value="year">Last year</option>
          </select>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Sort By
          </label>
          <select
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
          >
            <option value="relevance">Relevance</option>
            <option value="uploadDate">Upload Date</option>
            <option value="viewCount">View Count</option>
            <option value="rating">Rating</option>
          </select>
        </div>

        {/* Clear Filters */}
        <div className="flex items-end">
          <button
            onClick={clearFilters}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdvancedSearch;