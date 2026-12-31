const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const youtubeController = require('../controllers/youtubeController');

router.get('/search', authenticate, requireRole('ADMIN'), youtubeController.searchVideos);

module.exports = router;
