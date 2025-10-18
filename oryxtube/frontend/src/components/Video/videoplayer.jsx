import React, { useState, useRef, useEffect } from 'react';

const VideoPlayer = ({ video, qualities }) => {
  const videoRef = useRef(null);
  const [currentQuality, setCurrentQuality] = useState('auto');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const qualityOptions = [
    { value: 'auto', label: 'Auto' },
    ...qualities.map(q => ({
      value: q.quality,
      label: `${q.quality} (${q.bitrate})`
    }))
  ];

  const playbackRates = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  const handleQualityChange = (quality) => {
    setCurrentQuality(quality);
    setShowQualityMenu(false);
    // In a real implementation, you'd switch video source here
  };

  const handlePlaybackRateChange = (rate) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  return (
    <div className="relative">
      <video
        ref={videoRef}
        controls
        className="w-full rounded-lg"
        poster={video.thumbnailUrl}
      >
        <source src={video.videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Quality Selector */}
      <div className="absolute bottom-16 right-4">
        <div className="relative">
          <button
            onClick={() => setShowQualityMenu(!showQualityMenu)}
            className="glass-effect px-3 py-1 rounded text-sm hover:bg-white/20 transition-colors"
          >
            Quality: {currentQuality}
          </button>
          
          {showQualityMenu && (
            <div className="absolute bottom-full right-0 mb-2 glass-effect rounded-lg shadow-xl min-w-32">
              {qualityOptions.map(option => (
                <button
                  key={option.value}
                  onClick={() => handleQualityChange(option.value)}
                  className={`block w-full text-left px-4 py-2 hover:bg-white/10 transition-colors ${
                    currentQuality === option.value ? 'bg-primary-purple/50' : ''
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Playback Rate Selector */}
      <div className="absolute bottom-16 right-32">
        <div className="relative">
          <button className="glass-effect px-3 py-1 rounded text-sm hover:bg-white/20 transition-colors">
            Speed: {playbackRate}x
          </button>
          <div className="absolute bottom-full right-0 mb-2 glass-effect rounded-lg shadow-xl min-w-20 opacity-0 hover:opacity-100 invisible hover:visible transition-all">
            {playbackRates.map(rate => (
              <button
                key={rate}
                onClick={() => handlePlaybackRateChange(rate)}
                className={`block w-full text-left px-4 py-2 hover:bg-white/10 transition-colors ${
                  playbackRate === rate ? 'bg-primary-purple/50' : ''
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;