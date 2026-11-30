const express = require('express');
const router = express.Router();
const { registerComplaint, getMyComplaints, getAllComplaints, updateComplaintStatus } = require('../controllers/complaintController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.post('/', authenticate, registerComplaint);
router.get('/my', authenticate, getMyComplaints);
router.get('/admin/all', authenticate, requireAdmin, getAllComplaints);
router.put('/admin/:id', authenticate, requireAdmin, updateComplaintStatus);

module.exports = router;
