const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getBooksStats
} = require('../controllers/bookController');
const { protect, admin } = require('../middleware/auth');

// Public routes
router.get('/', getBooks); // Anyone can view all books
router.get('/:id', getBookById); // Anyone can view a specific book

// Admin only routes
router.post('/', protect, admin, createBook); // Only admin can create books
router.put('/:id', protect, admin, updateBook); // Only admin can update books
router.delete('/:id', protect, admin, deleteBook); // Only admin can delete books
router.get('/admin/stats', protect, admin, getBooksStats); // Admin dashboard stats

module.exports = router;