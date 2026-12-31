/**
 * YouTube Controller
 * Searches YouTube for videos to attach to course lessons.
 *
 * No API key required: fetches the public YouTube search results page and
 * parses the embedded ytInitialData JSON. Degrades gracefully on failure.
 */

const axios = require('axios');

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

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

    const limit = Math.min(25, Math.max(1, parseInt(maxResults, 10) || 8));
    const query = String(q).trim();

    const response = await axios.get('https://www.youtube.com/results', {
      params: { search_query: query, hl: 'en' },
      headers: {
        'User-Agent': USER_AGENT,
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+119; SOCS=CAI',
      },
      timeout: 15000,
    });

    const html = response.data || '';
    const match = html.match(/var ytInitialData = ({.*?});<\/script>/s);
    if (!match) {
      return res.status(502).json({
        success: false,
        statusCode: 502,
        error: 'PARSE_FAILED',
        message: 'Could not parse YouTube results. You can still paste a YouTube URL manually.',
      });
    }

    let data;
    try {
      data = JSON.parse(match[1]);
    } catch {
      return res.status(502).json({
        success: false,
        statusCode: 502,
        error: 'PARSE_FAILED',
        message: 'Could not parse YouTube results. You can still paste a YouTube URL manually.',
      });
    }

    const sections =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];

    const items = [];
    for (const sec of sections) {
      const list = sec?.itemSectionRenderer?.contents || [];
      for (const it of list) {
        const v = it?.videoRenderer;
        if (!v || !v.videoId) continue;
        const title =
          v.title?.runs?.map(r => r.text).join('') || v.title?.simpleText || '';
        const description =
          v.descriptionSnippet?.runs?.map(r => r.text).join('') ||
          v.descriptionSnippet?.simpleText ||
          '';
        const thumbnail =
          v.thumbnail?.thumbnails?.slice(-1)?.[0]?.url ||
          v.thumbnail?.thumbnails?.[0]?.url ||
          '';
        const channelTitle = v.ownerText?.runs?.[0]?.text || v.shortBylineText?.runs?.[0]?.text || '';
        items.push({
          videoId: v.videoId,
          title,
          description,
          thumbnail,
          channelTitle,
          publishedAt: v.publishedTimeText?.simpleText || '',
          url: `https://www.youtube.com/watch?v=${v.videoId}`,
        });
        if (items.length >= limit) break;
      }
      if (items.length >= limit) break;
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'YouTube search results retrieved.',
      data: items,
    });
  } catch (error) {
    console.error('[YOUTUBE SEARCH ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'YOUTUBE_SEARCH_FAILED',
      message: 'Failed to search YouTube. You can still paste a YouTube URL manually.',
    });
  }
}

module.exports = { searchVideos };
