import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7d');

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`/api/admin/analytics?period=${period}`);
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="aero-effect rounded-lg p-6">
              <div className="bg-gray-600 h-4 rounded w-1/2 mb-2"></div>
              <div className="bg-gray-600 h-8 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const periodOptions = [
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' },
    { value: '90d', label: 'Last 90 Days' },
    { value: '1y', label: 'Last Year' }
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="text-gray-400">Platform insights and performance metrics</p>
        </div>
        
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="bg-primary-black-light border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
        >
          {periodOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="aero-effect rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">User Growth</p>
              <p className="text-2xl font-bold text-white mt-1">
                {analytics?.userGrowth?.reduce((sum, day) => sum + day.count, 0) || 0}
              </p>
            </div>
            <div className="text-3xl text-green-500">📈</div>
          </div>
        </div>

        <div className="aero-effect rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Video Uploads</p>
              <p className="text-2xl font-bold text-white mt-1">
                {analytics?.videoUploads?.reduce((sum, day) => sum + day.count, 0) || 0}
              </p>
            </div>
            <div className="text-3xl text-blue-500">🎥</div>
          </div>
        </div>

        <div className="aero-effect rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Popular Categories</p>
              <p className="text-2xl font-bold text-white mt-1">
                {analytics?.popularCategories?.length || 0}
              </p>
            </div>
            <div className="text-3xl text-purple-500">🏷️</div>
          </div>
        </div>

        <div className="aero-effect rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Moderation Actions</p>
              <p className="text-2xl font-bold text-white mt-1">
                {analytics?.moderationStats?.reduce((sum, stat) => sum + stat.count, 0) || 0}
              </p>
            </div>
            <div className="text-3xl text-yellow-500">⚡</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Popular Categories */}
        <div className="aero-effect rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Popular Categories</h3>
          <div className="space-y-3">
            {analytics?.popularCategories?.map((category, index) => (
              <div key={category._id} className="flex items-center justify-between">
                <span className="text-white">{category._id}</span>
                <div className="flex items-center space-x-3">
                  <span className="text-gray-400 text-sm">
                    {category.count} videos
                  </span>
                  <span className="text-primary-purple text-sm">
                    {category.totalViews?.toLocaleString()} views
                  </span>
                </div>
              </div>
            ))}
          </div>
          {(!analytics?.popularCategories || analytics.popularCategories.length === 0) && (
            <p className="text-gray-400 text-center py-4">No category data available</p>
          )}
        </div>

        {/* Moderation Statistics */}
        <div className="aero-effect rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Moderation Status</h3>
          <div className="space-y-3">
            {analytics?.moderationStats?.map((stat, index) => (
              <div key={stat._id} className="flex items-center justify-between">
                <span className="text-white capitalize">{stat._id}</span>
                <span className="text-primary-purple font-semibold">
                  {stat.count}
                </span>
              </div>
            ))}
          </div>
          {(!analytics?.moderationStats || analytics.moderationStats.length === 0) && (
            <p className="text-gray-400 text-center py-4">No moderation data available</p>
          )}
        </div>
      </div>

      {/* Growth Charts Placeholder */}
      <div className="aero-effect rounded-lg p-6 mt-8">
        <h3 className="text-lg font-semibold text-white mb-4">Growth Overview</h3>
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-gray-400">
            Advanced charts and graphs would be implemented here with a charting library
          </p>
          <p className="text-sm text-gray-500 mt-2">
            (e.g., Chart.js, D3.js, or Recharts)
          </p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;