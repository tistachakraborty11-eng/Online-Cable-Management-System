const express = require('express');
const router = express.Router();
const { getMySubscriptions, createSubscription, renewSubscription, getAllSubscriptions } = require('../controllers/subscriptionController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/my', authenticate, getMySubscriptions);
router.post('/', authenticate, createSubscription);
router.post('/:id/renew', authenticate, renewSubscription);
router.get('/admin/all', authenticate, requireAdmin, getAllSubscriptions);

module.exports = router;
