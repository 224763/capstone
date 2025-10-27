const express = require('express');
const router = express.Router();
const {
  createBorrowRequest,
  getUserRequests,
  getAllRequests,
  updateRequestStatus,
  returnBook,
  getRequestStats
} = require('../controllers/requestController');
const { protect, admin } = require('../middleware/auth');

// User routes (protected)
router.post('/', protect, createBorrowRequest); // Create borrow request
router.get('/my-requests', protect, getUserRequests); // Get user's own requests

// Admin routes (protected + admin only)
router.get('/', protect, admin, getAllRequests); // Get all requests
router.put('/:id/status', protect, admin, updateRequestStatus); // Approve/Reject request
router.put('/:id/return', protect, admin, returnBook); // Mark as returned
router.get('/admin/stats', protect, admin, getRequestStats); // Admin dashboard stats

module.exports = router;