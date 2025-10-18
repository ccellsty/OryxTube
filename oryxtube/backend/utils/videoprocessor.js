const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class VideoProcessor {
  constructor() {
    this.qualities = [
      { name: '1080p', size: '1920x1080', bitrate: '5000k' },
      { name: '720p', size: '1280x720', bitrate: '2500k' },
      { name: '480p', size: '854x480', bitrate: '1000k' },
      { name: '360p', size: '640x360', bitrate: '700k' }
    ];
  }

  async processVideo(inputPath, videoId) {
    const outputDir = path.join('uploads', 'videos', videoId);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const processingResults = {
      durations: {},
      thumbnails: [],
      qualities: []
    };

    const duration = await this.getVideoDuration(inputPath);
    processingResults.durations.original = duration;

    processingResults.thumbnails = await this.createThumbnails(inputPath, videoId, duration);

    for (const quality of this.qualities) {
      const outputPath = path.join(outputDir, `${quality.name}.mp4`);
      await this.transcodeVideo(inputPath, outputPath, quality);
      processingResults.qualities.push({
        quality: quality.name,
        path: outputPath,
        size: quality.size,
        bitrate: quality.bitrate
      });
    }

    await this.createHLSStream(inputPath, videoId);
    fs.unlinkSync(inputPath);

    return processingResults;
  }

  async getVideoDuration(inputPath) {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(inputPath, (err, metadata) => {
        if (err) reject(err);
        resolve(metadata.format.duration);
      });
    });
  }

  async createThumbnails(inputPath, videoId, duration) {
    const thumbnailsDir = path.join('uploads', 'thumbnails', videoId);
    if (!fs.existsSync(thumbnailsDir)) {
      fs.mkdirSync(thumbnailsDir, { recursive: true });
    }

    const thumbnails = [];
    const timestamps = [duration * 0.1, duration * 0.3, duration * 0.5, duration * 0.7, duration * 0.9];

    for (let i = 0; i < timestamps.length; i++) {
      const timestamp = timestamps[i];
      const thumbnailPath = path.join(thumbnailsDir, `thumb-${i}.jpg`);
      
      await new Promise((resolve, reject) => {
        ffmpeg(inputPath)
          .screenshots({
            timestamps: [timestamp],
            filename: `thumb-${i}.jpg`,
            folder: thumbnailsDir,
            size: '640x360'
          })
          .on('end', resolve)
          .on('error', reject);
      });

      thumbnails.push(`/uploads/thumbnails/${videoId}/thumb-${i}.jpg`);
    }

    return thumbnails;
  }

  async transcodeVideo(inputPath, outputPath, quality) {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .size(quality.size)
        .videoBitrate(quality.bitrate)
        .outputOptions([
          '-c:v libx264',
          '-preset medium',
          '-crf 23',
          '-c:a aac',
          '-b:a 128k',
          '-movflags +faststart'
        ])
        .output(outputPath)
        .on('end', resolve)
        .on('error', reject)
        .run();
    });
  }

  async createHLSStream(inputPath, videoId) {
    const hlsDir = path.join('uploads', 'videos', videoId, 'hls');
    if (!fs.existsSync(hlsDir)) {
      fs.mkdirSync(hlsDir, { recursive: true });
    }

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .outputOptions([
          '-c:v libx264',
          '-c:a aac',
          '-ac 2',
          '-f hls',
          '-hls_time 6',
          '-hls_playlist_type vod',
          '-hls_segment_filename', path.join(hlsDir, 'segment%03d.ts')
        ])
        .output(path.join(hlsDir, 'playlist.m3u8'))
        .on('end', resolve)
        .on('error', reject)
        .run();
    });
  }
}

module.exports = new VideoProcessor();