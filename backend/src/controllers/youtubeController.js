/**
 * YouTube Controller
 * Searches YouTube for videos to attach to course lessons.
 *
 * Uses YOUTUBE_API_KEY env var. If missing, returns 503 with guidance.
 */

const axios = require('axios');
const config = require('../config/env');

async function searchVideos(req, res) {
  try {
    const { q, maxResults = 8 } = req.query;

    if (!q || !String(q).trim()) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        error: 'BAD_REQUEST',
        message: 'Query parameter "q" is required.',
      });
    }

    const apiKey = process.env.YOUTUBE_API_KEY || (config.youtube && config.youtube.apiKey) || '';
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        statusCode: 503,
        error: 'NOT_CONFIGURED',
        message: 'YouTube search is not configured. Set YOUTUBE_API_KEY in the environment to enable it. You can still paste a YouTube URL directly.',
      });
    }

    const limit = Math.min(25, Math.max(1, parseInt(maxResults, 10) || 8));

    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        q: String(q).trim(),
        type: 'video',
        maxResults: limit,
        key: apiKey,
      },
      timeout: 10000,
    });

    const items = (response.data.items || []).map(item => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || '',
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    }));

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'YouTube search results retrieved.',
      data: items,
    });
  } catch (error) {
    console.error('[YOUTUBE SEARCH ERROR]', error.message);
    const status = error.response?.status || 500;
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      success: false,
      statusCode: status,
      error: 'YOUTUBE_SEARCH_FAILED',
      message: error.response?.data?.error?.message || 'Failed to search YouTube.',
    });
  }
}

module.exports = { searchVideos };
