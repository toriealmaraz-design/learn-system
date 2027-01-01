/**
 * Admin Controller
 * Handles staging queue, global metrics, user management, and asset management.
 *
 * Covers: Admin Moderation & Asset Management (SRS Section 5)
 */

const { prisma } = require('../config/prisma');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const constants = require('../config/constants');

// ─── STAGING QUEUE ─────────────────────────────────────────
async function getStagingQueue(req, res) {
  try {
    const courses = await prisma.course.findMany({
      where: { status: 'PENDING_APPROVAL' },
      include: {
        creator: { select: { fullName: true, email: true } },
        modules: {
          include: { lessons: true },
          orderBy: { orderIndex: 'asc' },
        },
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Staging queue retrieved.',
      data: courses,
    });

  } catch (error) {
    console.error('[STAGING QUEUE ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to retrieve staging queue.',
    });
  }
}

// ─── APPROVE / REJECT COURSE ───────────────────────────────
async function updateCourseStatus(req, res) {
  try {
    const { courseId } = req.params;
    const { status, rejectionReason } = req.body;

    if (!['PUBLISHED', 'REJECTED'].includes(status)) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        error: 'BAD_REQUEST',
        message: 'status must be PUBLISHED or REJECTED.',
      });
    }

    if (status === 'REJECTED' && !rejectionReason?.trim()) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        error: 'BAD_REQUEST',
        message: 'rejectionReason is required when rejecting a course.',
      });
    }

    const course = await prisma.course.update({
      where: { id: courseId },
      data: {
        status,
        rejectionReason: status === 'REJECTED' ? rejectionReason : null,
      },
      include: {
        creator: { select: { fullName: true, email: true } },
      },
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: `Course status updated to ${status}.`,
      data: {
        id: course.id,
        title: course.title,
        status: course.status,
        rejectionReason: course.rejectionReason,
      },
    });

  } catch (error) {
    console.error('[UPDATE COURSE STATUS ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to update course status.',
    });
  }
}

// ─── GLOBAL METRICS ────────────────────────────────────────
async function getGlobalMetrics(req, res) {
  try {
    const [
      totalCourses,
      publishedCourses,
      totalUsers,
      totalOrders,
      totalRevenue,
      totalPlatformFees,
      totalCreatorEarnings,
      recentOrders,
    ] = await Promise.all([
      prisma.course.count(),
      prisma.course.count({ where: { status: 'PUBLISHED' } }),
      prisma.user.count(),
      prisma.order.count({ where: { paymentStatus: 'SUCCESSFUL' } }),
      prisma.order.aggregate({
        where: { paymentStatus: 'SUCCESSFUL' },
        _sum: { totalAmountGhs: true },
      }),
      prisma.order.aggregate({
        where: { paymentStatus: 'SUCCESSFUL' },
        _sum: { platformFeeGhs: true },
      }),
      prisma.order.aggregate({
        where: { paymentStatus: 'SUCCESSFUL' },
        _sum: { creatorShareGhs: true },
      }),
      prisma.order.findMany({
        where: { paymentStatus: 'SUCCESSFUL' },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          course: { select: { title: true, slug: true } },
          student: { select: { fullName: true, email: true } },
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Global platform metrics retrieved.',
      data: {
        courses: {
          total: totalCourses,
          published: publishedCourses,
          pendingApproval: (await prisma.course.count({ where: { status: 'PENDING_APPROVAL' } })),
          rejected: (await prisma.course.count({ where: { status: 'REJECTED' } })),
        },
        users: {
          total: totalUsers,
          byRole: await prisma.user.groupBy({
            by: ['role'],
            _count: { id: true },
          }),
        },
        financials: {
          totalOrders,
          totalRevenueGhs: totalRevenue._sum.totalAmountGhs || 0,
          totalPlatformFeesGhs: totalPlatformFees._sum.platformFeeGhs || 0,
          totalCreatorEarningsGhs: totalCreatorEarnings._sum.creatorShareGhs || 0,
          platformMarginPercent: totalRevenue._sum.totalAmountGhs > 0
            ? parseFloat((((totalPlatformFees._sum.platformFeeGhs || 0) / (totalRevenue._sum.totalAmountGhs || 1)) * 100).toFixed(2))
            : 0,
        },
        recentOrders,
      },
    });

  } catch (error) {
    console.error('getGlobalMetrics error:', error);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Internal server error' });
  }
}

// ─── USER MANAGEMENT GRID ──────────────────────────────────
async function getUserGrid(req, res) {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = role && role !== 'all' ? { role } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          phone: true,
          createdAt: true,
          _count: { select: { createdCourses: true, studentOrders: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'User grid retrieved.',
      meta: {
        totalItems: total,
        itemCount: users.length,
        itemsPerPage: limitNum,
        totalPages: Math.ceil(total / limitNum),
        currentPage: pageNum,
      },
      data: users,
    });

  } catch (error) {
    console.error('[USER GRID ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to retrieve user grid.',
    });
  }
}

// ─── DELETE USER ───────────────────────────────────────────
async function deleteUser(req, res) {
  try {
    const { userId } = req.params;

    if (req.user.userId === userId) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        error: 'BAD_REQUEST',
        message: 'You cannot delete your own account.',
      });
    }

    await prisma.user.delete({ where: { id: userId } });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'User deleted.',
    });
  } catch (error) {
    console.error('[DELETE USER ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to delete user.',
    });
  }
}

// ─── UPDATE USER ROLE ──────────────────────────────────────
async function updateUserRole(req, res) {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    const validRoles = ['ADMIN', 'STUDENT']; // CREATOR role removed; admin creates courses
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        error: 'BAD_REQUEST',
        message: `role must be one of: ${validRoles.join(', ')}.`,
      });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
      },
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'User role updated.',
      data: user,
    });

  } catch (error) {
    console.error('[UPDATE USER ROLE ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to update user role.',
    });
  }
}

// ─── SYSTEM ASSETS ─────────────────────────────────────────
async function getSystemAssets(req, res) {
  try {
    const assets = await prisma.systemAsset.findMany({
      orderBy: { key: 'asc' },
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'System assets retrieved.',
      data: assets,
    });

  } catch (error) {
    console.error('[GET SYSTEM ASSETS ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to retrieve system assets.',
    });
  }
}

// ─── UPDATE SYSTEM ASSET ───────────────────────────────────
async function updateSystemAsset(req, res) {
  try {
    const { key, fileUrl, mimeType } = req.body;

    if (!key || !fileUrl) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        error: 'BAD_REQUEST',
        message: 'key and fileUrl are required.',
      });
    }

    const asset = await prisma.systemAsset.upsert({
      where: { key },
      update: { fileUrl, mimeType },
      create: {
        id: crypto.randomUUID(),
        key,
        fileUrl,
        mimeType,
      },
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'System asset updated.',
      data: asset,
    });

  } catch (error) {
    console.error('[UPDATE SYSTEM ASSET ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to update system asset.',
    });
  }
}

// ─── CREATE SWIPE ASSET (Creator uploads promo materials) ──
async function createSwipeAsset(req, res) {
  try {
    const { courseId } = req.params;
    const { title, assetType, contentText, fileUrl } = req.body;

    // Verify course ownership
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { creatorId: true },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        error: 'NOT_FOUND',
        message: 'Course not found.',
      });
    }

    if (course.creatorId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        statusCode: 403,
        error: 'FORBIDDEN',
        message: 'You can only add swipe assets to your own courses.',
      });
    }

    const swipe = await prisma.swipeAsset.create({
      data: {
        id: crypto.randomUUID(),
        courseId,
        title,
        assetType: assetType || 'WHATSAPP_SCRIPT',
        contentText: contentText || null,
        fileUrl: fileUrl || null,
      },
    });

    return res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Swipe asset created.',
      data: swipe,
    });

  } catch (error) {
    console.error('[CREATE SWIPE ASSET ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to create swipe asset.',
    });
  }
}

// ─── COURSE DETAIL ─────────────────────────────────────────
async function getCourseDetail(req, res) {
  try {
    const { courseId } = req.params;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        creator: {
          select: {
            id: true,
            fullName: true,
            email: true,
            _count: {
              select: {
                createdCourses: { where: { status: 'PUBLISHED' } },
              },
            },
          },
        },
        modules: {
          include: { lessons: { orderBy: { orderIndex: 'asc' } } },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        error: 'NOT_FOUND',
        message: 'Course not found.',
      });
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Course detail retrieved.',
      data: course,
    });

  } catch (error) {
    console.error('[GET COURSE DETAIL ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to retrieve course detail.',
    });
  }
}

// ─── APPROVE COURSE ────────────────────────────────────────
async function approveCourse(req, res) {
  try {
    const { courseId } = req.params;
    const { note } = req.body;

    const course = await prisma.course.update({
      where: { id: courseId },
      data: {
        status: 'PUBLISHED',
        rejectionReason: null,
      },
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Course approved.',
      data: { id: course.id, status: course.status },
    });

  } catch (error) {
    console.error('[APPROVE COURSE ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to approve course.',
    });
  }
}

// ─── REJECT COURSE ─────────────────────────────────────────
async function rejectCourse(req, res) {
  try {
    const { courseId } = req.params;
    const { reason } = req.body;

    if (!reason?.trim()) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        error: 'BAD_REQUEST',
        message: 'reason is required.',
      });
    }

    const course = await prisma.course.update({
      where: { id: courseId },
      data: {
        status: 'REJECTED',
        rejectionReason: reason,
      },
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Course rejected.',
      data: { id: course.id, status: course.status },
    });

  } catch (error) {
    console.error('[REJECT COURSE ERROR]', error.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to reject course.',
    });
  }
}

// ─── GITHUB PUBLIC REPO SEARCH (no API key) ────────────────
const axios = require('axios');

const SUBJECT_KEYWORDS = {
  'English': ['reading', 'comprehension', 'spelling', 'grammar', 'writing', 'literacy', 'vocabulary', 'story'],
  'Math': ['math', 'maths', 'arithmetic', 'fractions', 'multiplication', 'numeracy', 'calculation'],
  'Science': ['science', 'chemistry', 'physics', 'biology', 'experiment', 'solar', 'matter'],
  'Computer Skills': ['typing', 'keyboard', 'coding', 'programming', 'computer', 'software'],
  'Digital Literacy': ['digital literacy', 'internet safety', 'cyber', 'search', 'online safety'],
  'Artificial Intelligence': ['artificial intelligence', 'machine learning', 'neural'],
  'Coding': ['coding', 'scratch', 'blockly', 'algorithm', 'puzzle'],
};

const GITHUB_API = 'https://api.github.com/search/repositories';

/**
 * Search GitHub repositories anonymously (no token).
 * GitHub allows unauthenticated search but rate-limits it (~10 requests/min),
 * so results are cached briefly server-side and capped in size.
 */
async function searchPublicRepos({ query, limit = 20 }) {
  const cacheKey = `gh:${query.toLowerCase()}:${limit}`;
  const cacheFile = path.join(__dirname, '..', '..', '..', '.tmp', 'gh-search-cache.json');
  const now = Date.now();
  let cache = {};
  try {
    if (fs.existsSync(cacheFile)) cache = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  } catch { cache = {}; }

  if (cache[cacheKey] && now - cache[cacheKey].ts < 10 * 60 * 1000) {
    return { results: cache[cacheKey].data, cached: true };
  }

  const q = `${query} in:name,description,readme`;
  const { data } = await axios.get(GITHUB_API, {
    params: { q, sort: 'stars', order: 'desc', per_page: Math.min(Math.max(limit, 1), 50) },
    timeout: 12000,
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'nexuslearn-admin' },
  });

  const items = (data.items || []).slice(0, limit).map((repo) => {
    const blob = `${repo.name || ''} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
    const subjects = Object.keys(SUBJECT_KEYWORDS).filter((s) =>
      SUBJECT_KEYWORDS[s].some((kw) => blob.includes(kw))
    );
    const isGame = /\bgame(s)?\b/.test(blob) || /game/i.test(repo.name || '');
    const isCourse = /course|curriculum|lesson|tutorial|bootcamp/i.test(blob) || /course/i.test(repo.name || '');
    // "Awesome"/curated link lists are mostly directories, not playable products.
    const isList =
      /^awesome\b/i.test(repo.name || '') ||
      /awesome-.*/i.test(repo.name || '') ||
      /(awesome|curated list|list of|resources?|tools?)/i.test(repo.description || '');

    return {
      fullName: repo.full_name,
      url: repo.html_url,
      description: repo.description || null,
      language: repo.language || null,
      stars: repo.stargazers_count ?? 0,
      topics: (repo.topics || []).slice(0, 10),
      kind: isGame ? 'game' : isCourse ? 'course' : 'other',
      subjects,
      isList,
      fitNote: subjects.length
        ? `Matches our subjects: ${subjects.join(', ')}.`
        : 'No direct match to our seven subjects — review manually.',
    };
  });

  // Rank: real games/courses with a subject match first, then real repos,
  // then curated lists; break ties by stars. This keeps link-lists from
  // outranking actual playable repos.
  items.sort((a, b) => {
    const score = (r) => (r.isList ? 0 : 10) + (r.subjects.length ? 5 : 0) + (r.kind !== 'other' ? 3 : 0);
    return score(b) - score(a) || (b.stars || 0) - (a.stars || 0);
  });

  try {
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
    cache[cacheKey] = { ts: now, data: items };
    fs.writeFileSync(cacheFile, JSON.stringify(cache));
  } catch { /* caching is best-effort */ }

  return { results: items, cached: false };
}

async function githubSearch(req, res) {
  try {
    const { query, limit = 20 } = req.body || {};
    if (!query || !String(query).trim()) {
      return res.status(400).json({ message: 'query is required' });
    }
    const { results, cached } = await searchPublicRepos({
      query: String(query).trim(),
      limit: parseInt(limit, 10) || 20,
    });
    res.json({ results, cached });
  } catch (err) {
    const status = err.response?.status === 403 ? 429 : 502;
    res.status(status).json({
      message: err.response?.status === 403
        ? 'GitHub rate limit reached (anonymous search). Wait a minute and retry.'
        : 'GitHub search failed. Check the backend network and try again.',
    });
  }
}

async function saveCatalogItem(req, res) {
  try {
    const prisma = require('../config/prisma');
    const { fullName, url, kind, description, subjects, stars, gameId } = req.body || {};
    if (!fullName || !url || !kind) {
      return res.status(400).json({ message: 'fullName, url and kind are required' });
    }
    const item = await prisma.savedCatalogItem.create({
      data: {
        source: 'github',
        kind,
        fullName: String(fullName),
        url: String(url),
        description: description || null,
        subjects: subjects || null,
        stars: Number(stars) || 0,
        status: 'PENDING',
        gameId: gameId || null,
      },
    });
    res.status(201).json({ item });
  } catch (err) {
    console.error('saveCatalogItem error', err);
    res.status(500).json({ message: 'Failed to save catalog item' });
  }
}

async function listSavedCatalog(req, res) {
  try {
    const prisma = require('../config/prisma');
    const items = await prisma.savedCatalogItem.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ items });
  } catch (err) {
    console.error('listSavedCatalog error', err);
    res.status(500).json({ message: 'Failed to load catalog' });
  }
}

async function updateCatalogStatus(req, res) {
  try {
    const prisma = require('../config/prisma');
    const { id } = req.params;
    const { status } = req.body || {};
    if (!['PENDING', 'ACCEPTED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const item = await prisma.savedCatalogItem.update({ where: { id }, data: { status } });
    res.json({ item });
  } catch (err) {
    console.error('updateCatalogStatus error', err);
    res.status(500).json({ message: 'Failed to update item' });
  }
}

module.exports = {
  getStagingQueue,
  getCourseDetail,
  approveCourse,
  rejectCourse,
  updateCourseStatus,
  getGlobalMetrics,
  getUserGrid,
  updateUserRole,
  saveCatalogItem,
  listSavedCatalog,
  updateCatalogStatus,
  deleteUser,
  getSystemAssets,
  updateSystemAsset,
  createSwipeAsset,
  githubSearch,
};
