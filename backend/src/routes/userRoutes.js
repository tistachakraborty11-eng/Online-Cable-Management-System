const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getAllCustomers, addCustomer, updateCustomer, deleteCustomer } = require('../controllers/userController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// Customer routes
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);

// Admin routes
router.get('/admin/customers', authenticate, requireAdmin, getAllCustomers);
router.post('/admin/customers', authenticate, requireAdmin, addCustomer);
router.put('/admin/customers/:id', authenticate, requireAdmin, updateCustomer);
router.delete('/admin/customers/:id', authenticate, requireAdmin, deleteCustomer);

module.exports = router;
