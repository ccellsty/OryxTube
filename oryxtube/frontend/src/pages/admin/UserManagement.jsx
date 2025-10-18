import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [searchTerm]);

  const fetchUsers = async () => {
    try {
      const params = searchTerm ? { search: searchTerm } : {};
      const response = await axios.get('/api/admin/users', { params });
      setUsers(response.data.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, updates) => {
    try {
      const response = await axios.patch(`/api/admin/users/${userId}`, updates);
      setUsers(users.map(user => 
        user._id === userId ? response.data.data.user : user
      ));
      setEditingUser(null);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const banUser = async (userId, duration = null, reason = '') => {
    try {
      const bannedUntil = duration ? new Date(Date.now() + duration) : null;
      await axios.patch(`/api/admin/users/${userId}`, {
        isBanned: true,
        banReason: reason,
        bannedUntil
      });
      fetchUsers();
    } catch (error) {
      console.error('Error banning user:', error);
    }
  };

  const unbanUser = async (userId) => {
    try {
      await axios.patch(`/api/admin/users/${userId}`, {
        isBanned: false,
        banReason: null,
        bannedUntil: null
      });
      fetchUsers();
    } catch (error) {
      console.error('Error unbanning user:', error);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="aero-effect rounded-lg p-6">
          <div className="bg-gray-600 h-8 rounded w-1/3 mb-4"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-gray-600 h-16 rounded mb-2"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">User Management</h1>
          <p className="text-gray-400">Manage user accounts and permissions</p>
        </div>
        
        <input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-primary-black-light border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
        />
      </div>

      <div className="aero-effect rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/20">
              <th className="text-left p-4 text-gray-400 font-medium">User</th>
              <th className="text-left p-4 text-gray-400 font-medium">Role</th>
              <th className="text-left p-4 text-gray-400 font-medium">Status</th>
              <th className="text-left p-4 text-gray-400 font-medium">Joined</th>
              <th className="text-left p-4 text-gray-400 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-b border-white/10 hover:bg-white/5">
                <td className="p-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={user.profilePicture || '/default-avatar.png'}
                      alt={user.username}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="text-white font-medium">{user.username}</p>
                      <p className="text-gray-400 text-sm">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  {editingUser === user._id ? (
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user._id, { role: e.target.value })}
                      className="bg-primary-black-light border border-gray-600 rounded px-2 py-1 text-white text-sm"
                    >
                      <option value="user">User</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className={`px-2 py-1 rounded text-xs ${
                      user.role === 'admin' 
                        ? 'bg-purple-500/20 text-purple-500'
                        : user.role === 'moderator'
                        ? 'bg-blue-500/20 text-blue-500'
                        : 'bg-gray-500/20 text-gray-500'
                    }`}>
                      {user.role}
                    </span>
                  )}
                </td>
                <td className="p-4">
                  {user.isBanned ? (
                    <span className="px-2 py-1 bg-red-500/20 text-red-500 rounded text-xs">
                      Banned
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-green-500/20 text-green-500 rounded text-xs">
                      Active
                    </span>
                  )}
                </td>
                <td className="p-4 text-gray-400 text-sm">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setEditingUser(editingUser === user._id ? null : user._id)}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
                    >
                      {editingUser === user._id ? 'Save' : 'Edit'}
                    </button>
                    
                    {user.isBanned ? (
                      <button
                        onClick={() => unbanUser(user._id)}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors"
                      >
                        Unban
                      </button>
                    ) : (
                      <button
                        onClick={() => banUser(user._id, 7 * 24 * 60 * 60 * 1000, 'Violation of terms')}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors"
                      >
                        Ban
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;