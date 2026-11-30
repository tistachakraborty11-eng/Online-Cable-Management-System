const express = require('express');
const router = express.Router();
const { getDashboardStats, getCustomerDashboard, getReports } = require('../controllers/dashboardController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/admin', authenticate, requireAdmin, getDashboardStats);
router.get('/customer', authenticate, getCustomerDashboard);
router.get('/admin/reports', authenticate, requireAdmin, getReports);

module.exports = router;
