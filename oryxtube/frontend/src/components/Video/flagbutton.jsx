import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

const FlagButton = ({ videoId, type = 'video' }) => {
  const [showModal, setShowModal] = useState(false);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const handleFlag = async () => {
    if (!user) {
      alert('Please log in to flag content');
      return;
    }

    if (!reason.trim()) {
      alert('Please provide a reason for flagging');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(`/api/flags/${type}/${videoId}`, { reason });
      setShowModal(false);
      setReason('');
      alert('Content flagged successfully. Our moderators will review it.');
    } catch (error) {
      console.error('Error flagging content:', error);
      alert('Error flagging content. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const flagReasons = [
    'Inappropriate content',
    'Spam or misleading',
    'Harassment or bullying',
    'Violence or harmful acts',
    'Copyright infringement',
    'Other'
  ];

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="text-gray-400 hover:text-red-500 transition-colors"
        title={`Flag this ${type}`}
      >
        🚩
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="aero-effect p-6 rounded-lg w-96">
            <h3 className="text-lg font-semibold text-white mb-4">
              Flag {type === 'video' ? 'Video' : 'Comment'}
            </h3>
            
            <div className="space-y-3 mb-4">
              {flagReasons.map((flagReason) => (
                <button
                  key={flagReason}
                  onClick={() => setReason(flagReason)}
                  className={`block w-full text-left px-3 py-2 rounded transition-colors ${
                    reason === flagReason
                      ? 'bg-primary-purple/20 text-primary-purple'
                      : 'hover:bg-white/10 text-gray-300'
                  }`}
                >
                  {flagReason}
                </button>
              ))}
            </div>

            <textarea
              placeholder="Additional details (optional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-primary-black-light border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-purple"
              rows="3"
            />

            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleFlag}
                disabled={isSubmitting || !reason.trim()}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Flagging...' : 'Flag Content'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FlagButton;