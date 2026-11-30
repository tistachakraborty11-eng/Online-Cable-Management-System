const express = require('express');
const router = express.Router();
const { simulatePayment, getPaymentHistory, getAllPayments } = require('../controllers/paymentController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.post('/simulate', authenticate, simulatePayment);
router.get('/history', authenticate, getPaymentHistory);
router.get('/admin/all', authenticate, requireAdmin, getAllPayments);

module.exports = router;
