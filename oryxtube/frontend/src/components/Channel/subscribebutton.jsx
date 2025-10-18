import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const SubscribeButton = ({ channelId, initialSubscriberCount }) => {
  const { user } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(initialSubscriberCount);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && channelId) {
      checkSubscriptionStatus();
    }
  }, [user, channelId]);

  const checkSubscriptionStatus = async () => {
    try {
      const response = await axios.get(`/api/subscriptions/${channelId}/status`);
      setIsSubscribed(response.data.data.subscribed);
      setSubscriberCount(response.data.data.subscriberCount);
    } catch (error) {
      console.error('Error checking subscription status:', error);
    }
  };

  const handleSubscribe = async () => {
    if (!user) {
      // Redirect to login or show login modal
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`/api/subscriptions/${channelId}/subscribe`);
      setIsSubscribed(response.data.data.subscribed);
      setSubscriberCount(response.data.data.subscriberCount);
    } catch (error) {
      console.error('Error updating subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || user.id === channelId) return null;

  return (
    <button
      onClick={handleSubscribe}
      disabled={isLoading}
      className={`px-6 py-2 rounded-full font-semibold transition-all ${
        isSubscribed
          ? 'bg-gray-600 hover:bg-gray-700 text-white'
          : 'bg-primary-purple hover:bg-secondary-purple text-white animate-pulse-glow'
      } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {isSubscribed ? 'Subscribed' : 'Subscribe'} • {subscriberCount.toLocaleString()}
    </button>
  );
};

export default SubscribeButton;