import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Settings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('site');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/admin/settings');
      setSettings(response.data.data.settings);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (section, updates) => {
    setSaving(true);
    try {
      // In a real implementation, you'd send these to the backend
      console.log('Updating settings:', section, updates);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update local state
      setSettings(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          ...updates
        }
      }));
      
      alert('Settings updated successfully!');
    } catch (error) {
      console.error('Error updating settings:', error);
      alert('Error updating settings');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'site', name: 'Site Settings', icon: '🌐' },
    { id: 'moderation', name: 'Moderation', icon: '🛡️' },
    { id: 'upload', name: 'Upload Settings', icon: '📤' }
  ];

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="aero-effect rounded-lg p-6">
          <div className="bg-gray-600 h-8 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-gray-600 h-4 rounded w-full"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">System Settings</h1>
        <p className="text-gray-400">Configure platform settings and preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 glass-effect rounded-lg p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === tab.id
                ? 'bg-primary-purple text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Site Settings */}
      {activeTab === 'site' && (
        <div className="aero-effect rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Site Settings</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Site Name</p>
                <p className="text-gray-400 text-sm">The name of your platform</p>
              </div>
              <input
                type="text"
                value={settings?.site?.name || ''}
                onChange={(e) => updateSettings('site', { name: e.target.value })}
                className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Allow Registrations</p>
                <p className="text-gray-400 text-sm">Allow new users to create accounts</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings?.site?.allowRegistrations || false}
                  onChange={(e) => updateSettings('site', { allowRegistrations: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-purple"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Max Video Size (MB)</p>
                <p className="text-gray-400 text-sm">Maximum allowed video file size</p>
              </div>
              <input
                type="number"
                value={settings?.site?.maxVideoSize || 500}
                onChange={(e) => updateSettings('site', { maxVideoSize: parseInt(e.target.value) })}
                className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white w-24 focus:outline-none focus:ring-2 focus:ring-primary-purple"
              />
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/20">
            <button
              onClick={() => updateSettings('site', settings.site)}
              disabled={saving}
              className="px-6 py-2 bg-primary-purple hover:bg-secondary-purple text-white rounded transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Site Settings'}
            </button>
          </div>
        </div>
      )}

      {/* Moderation Settings */}
      {activeTab === 'moderation' && (
        <div className="aero-effect rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Moderation Settings</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Auto-Flag Suspicious Content</p>
                <p className="text-gray-400 text-sm">Automatically flag potentially inappropriate content</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings?.moderation?.autoFlagSuspicious || false}
                  onChange={(e) => updateSettings('moderation', { autoFlagSuspicious: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-purple"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Pre-Moderate New Users</p>
                <p className="text-gray-400 text-sm">Require moderation for content from new users</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings?.moderation?.preModerateNewUsers || false}
                  onChange={(e) => updateSettings('moderation', { preModerateNewUsers: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-purple"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Flags Before Auto-Removal</p>
                <p className="text-gray-400 text-sm">Number of flags before content is automatically removed</p>
              </div>
              <input
                type="number"
                value={settings?.moderation?.maxFlagsBeforeRemoval || 3}
                onChange={(e) => updateSettings('moderation', { maxFlagsBeforeRemoval: parseInt(e.target.value) })}
                className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white w-24 focus:outline-none focus:ring-2 focus:ring-primary-purple"
                min="1"
                max="10"
              />
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/20">
            <button
              onClick={() => updateSettings('moderation', settings.moderation)}
              disabled={saving}
              className="px-6 py-2 bg-primary-purple hover:bg-secondary-purple text-white rounded transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Moderation Settings'}
            </button>
          </div>
        </div>
      )}

      {/* Upload Settings */}
      {activeTab === 'upload' && (
        <div className="aero-effect rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Upload Settings</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Max Video Duration (seconds)</p>
                <p className="text-gray-400 text-sm">Maximum allowed video duration</p>
              </div>
              <input
                type="number"
                value={settings?.upload?.maxDuration || 3600}
                onChange={(e) => updateSettings('upload', { maxDuration: parseInt(e.target.value) })}
                className="bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white w-24 focus:outline-none focus:ring-2 focus:ring-primary-purple"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Enable Video Processing</p>
                <p className="text-gray-400 text-sm">Process videos for multiple qualities</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings?.upload?.enableProcessing || false}
                  onChange={(e) => updateSettings('upload', { enableProcessing: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-purple"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Auto-Create Thumbnails</p>
                <p className="text-gray-400 text-sm">Automatically generate video thumbnails</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings?.upload?.createThumbnails || false}
                  onChange={(e) => updateSettings('upload', { createThumbnails: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-purple"></div>
              </label>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/20">
            <button
              onClick={() => updateSettings('upload', settings.upload)}
              disabled={saving}
              className="px-6 py-2 bg-primary-purple hover:bg-secondary-purple text-white rounded transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Upload Settings'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;