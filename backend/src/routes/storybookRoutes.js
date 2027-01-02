const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const c = require('../controllers/storybookController');

router.get('/', c.listStorybooks);
router.post('/', authenticate, requireRole('ADMIN'), c.createStorybook);
router.delete('/:id', authenticate, requireRole('ADMIN'), c.deleteStorybook);

module.exports = router;