const express = require('express');
const router = express.Router();
const { getPackages, getAllPackages, addPackage, updatePackage, deletePackage } = require('../controllers/packageController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/', getPackages);
router.get('/all', authenticate, requireAdmin, getAllPackages);
router.post('/admin', authenticate, requireAdmin, addPackage);
router.put('/admin/:id', authenticate, requireAdmin, updatePackage);
router.delete('/admin/:id', authenticate, requireAdmin, deletePackage);

module.exports = router;
