/**
 * Course Routes — /api/v1/courses
 */

const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const { requirePermission, requireRole } = require('../middleware/rbac');
const courseController = require('../controllers/courseController');
const reviewController = require('../controllers/reviewController');

// Public: Browse published courses
router.get('/', courseController.listCourses);

// Optional auth: Get single course (enriches if logged in)
router.get('/:id', optionalAuth, courseController.getCourse);
router.post('/:id/enroll', authenticate, courseController.enrollInCourse);

// Authenticated: Course CRUD
router.post('/', authenticate, requirePermission('course:create'), courseController.createCourse);
router.put('/:id', authenticate, requirePermission('course:read_own'), courseController.updateCourse);
router.delete('/:id', authenticate, courseController.deleteCourse);

// Modules & Lessons (nested under courses)
router.post('/:courseId/modules', authenticate, requirePermission('course:create'), courseController.createModule);
router.post('/modules/:moduleId/lessons', authenticate, requirePermission('course:create'), courseController.createLesson);

// Creator stats
router.get('/stats/creator', authenticate, requireRole('ADMIN'), courseController.getCreatorCourseStats);

// Reviews (nested under courses)
router.get('/:courseId/reviews', reviewController.getCourseReviews);
router.post('/:courseId/reviews', authenticate, reviewController.createOrUpdateReview);

module.exports = router;
