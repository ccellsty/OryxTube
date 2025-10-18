import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard');
      setStats(response.data.data.statistics);
      setRecentActivities(response.data.data.recentActivities);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aero-effect rounded-lg p-6">
              <div className="bg-gray-600 h-4 rounded w-1/2 mb-2"></div>
              <div className="bg-gray-600 h-8 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers,
      icon: '👥',
      color: 'blue',
      link: '/admin/users'
    },
    {
      title: 'Total Videos',
      value: stats?.totalVideos,
      icon: '🎥',
      color: 'purple',
      link: '/admin/videos'
    },
    {
      title: 'Pending Moderation',
      value: stats?.pendingModeration,
      icon: '⏳',
      color: 'yellow',
      link: '/admin/videos?status=pending'
    },
    {
      title: 'Flagged Content',
      value: stats?.flaggedContent,
      icon: '🚩',
      color: 'red',
      link: '/admin/videos?status=flagged'
    }
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Welcome to the OryxTube administration panel</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => (
          <Link
            key={index}
            to={card.link}
            className="aero-effect rounded-lg p-6 hover:scale-105 transition-transform cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">{card.title}</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {card.value?.toLocaleString()}
                </p>
              </div>
              <div className="text-3xl">{card.icon}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="aero-effect rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Activities</h3>
          <div className="space-y-4">
            {recentActivities.slice(0, 5).map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 hover:bg-white/5 rounded-lg transition-colors">
                <div className="w-2 h-2 bg-primary-purple rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="text-white text-sm">
                    <span className="font-medium">{activity.owner?.channelName}</span>
                    <span className="text-gray-400"> uploaded </span>
                    <span className="font-medium">{activity.title}</span>
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    {new Date(activity.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  activity.moderationStatus === 'pending' 
                    ? 'bg-yellow-500/20 text-yellow-500'
                    : 'bg-red-500/20 text-red-500'
                }`}>
                  {activity.moderationStatus}
                </span>
              </div>
            ))}
          </div>
          {recentActivities.length === 0 && (
            <p className="text-gray-400 text-center py-4">No recent activities</p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="aero-effect rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              to="/admin/videos?status=pending"
              className="flex items-center justify-between p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg hover:bg-yellow-500/20 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">⏳</span>
                <div>
                  <p className="text-white font-medium">Review Pending Videos</p>
                  <p className="text-yellow-400 text-sm">
                    {stats?.pendingModeration} videos waiting
                  </p>
                </div>
              </div>
              <span className="text-yellow-400">→</span>
            </Link>

            <Link
              to="/admin/users"
              className="flex items-center justify-between p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg hover:bg-blue-500/20 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">👥</span>
                <div>
                  <p className="text-white font-medium">Manage Users</p>
                  <p className="text-blue-400 text-sm">
                    {stats?.totalUsers} total users
                  </p>
                </div>
              </div>
              <span className="text-blue-400">→</span>
            </Link>

            <Link
              to="/admin/analytics"
              className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/30 rounded-lg hover:bg-green-500/20 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">📈</span>
                <div>
                  <p className="text-white font-medium">View Analytics</p>
                  <p className="text-green-400 text-sm">
                    Platform insights and metrics
                  </p>
                </div>
              </div>
              <span className="text-green-400">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;