const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const c = require('../controllers/latexLessonController');

router.get('/', authenticate, c.listLessons);
router.get('/:id', authenticate, c.getLesson);
router.post('/', authenticate, requireRole('ADMIN'), c.createLesson);
router.delete('/:id', authenticate, requireRole('ADMIN'), c.deleteLesson);
router.post('/:id/submit', authenticate, c.submitQuiz);

module.exports = router;