const express = require('express');
const router = express.Router();
const { getNotifications, markAllRead, markRead, sendNotification } = require('../controllers/notificationController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/', authenticate, getNotifications);
router.put('/read-all', authenticate, markAllRead);
router.put('/:id/read', authenticate, markRead);
router.post('/admin/send', authenticate, requireAdmin, sendNotification);

module.exports = router;
