const Request = require('../models/Request');
const Book = require('../models/Book');
const User = require('../models/User');

// @desc    Create a borrow request
// @route   POST /api/requests
// @access  Private (User)
const createBorrowRequest = async (req, res) => {
  try {
    const { bookId, notes } = req.body;
    const userId = req.user._id;

    if (!bookId) {
      return res.status(400).json({ message: 'Book ID is required' });
    }

    // Check if book exists and is available
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'Book is currently not available' });
    }

    // Check if user already has a pending or approved request for this book
    const existingRequest = await Request.findOne({
      user: userId,
      book: bookId,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingRequest) {
      const status = existingRequest.status;
      return res.status(400).json({ 
        message: `You already have a ${status} request for this book` 
      });
    }

    // Create the borrow request
    const request = await Request.create({
      user: userId,
      book: bookId,
      notes: notes || ''
    });

    const populatedRequest = await Request.findById(request._id)
      .populate('user', 'name email')
      .populate('book', 'title author genre');

    res.status(201).json({
      request: populatedRequest,
      message: 'Borrow request created successfully'
    });
  } catch (error) {
    console.error('Create borrow request error:', error);
    res.status(500).json({ message: 'Server error creating request' });
  }
};

// @desc    Get user's borrow requests
// @route   GET /api/requests/my-requests
// @access  Private (User)
const getUserRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let filter = { user: req.user._id };
    if (status) filter.status = status;

    const requests = await Request.find(filter)
      .populate('book', 'title author genre availableCopies')
      .populate('approvedBy', 'name email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Request.countDocuments(filter);

    res.json({
      requests,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get user requests error:', error);
    res.status(500).json({ message: 'Server error fetching requests' });
  }
};

// @desc    Get all borrow requests (Admin)
// @route   GET /api/requests
// @access  Private (Admin only)
const getAllRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let filter = {};
    if (status) filter.status = status;

    const requests = await Request.find(filter)
      .populate('user', 'name email')
      .populate('book', 'title author genre availableCopies')
      .populate('approvedBy', 'name email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Request.countDocuments(filter);

    res.json({
      requests,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all requests error:', error);
    res.status(500).json({ message: 'Server error fetching requests' });
  }
};

// @desc    Approve/Reject a borrow request
// @route   PUT /api/requests/:id/status
// @access  Private (Admin only)
const updateRequestStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const requestId = req.params.id;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        message: 'Status must be either approved or rejected' 
      });
    }

    const request = await Request.findById(requestId)
      .populate('user', 'name email')
      .populate('book');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ 
        message: 'Only pending requests can be approved or rejected' 
      });
    }

    // If approving, check if book is still available
    if (status === 'approved') {
      const book = await Book.findById(request.book._id);
      
      if (book.availableCopies <= 0) {
        return res.status(400).json({ 
          message: 'Book is no longer available' 
        });
      }

      // Update book availability
      book.availableCopies -= 1;
      book.currentBorrowers.push({
        user: request.user._id,
        borrowDate: new Date(),
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days
      });

      await book.save();

      // Add book to user's borrowed books
      await User.findByIdAndUpdate(
        request.user._id,
        { $addToSet: { borrowedBooks: request.book._id } }
      );
    }

    // Update request status
    request.status = status;
    request.approvedBy = req.user._id;
    request.notes = notes || request.notes;
    
    await request.save();

    const updatedRequest = await Request.findById(requestId)
      .populate('user', 'name email')
      .populate('book', 'title author genre')
      .populate('approvedBy', 'name email');

    res.json({
      request: updatedRequest,
      message: `Request ${status} successfully`
    });
  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({ message: 'Server error updating request' });
  }
};

// @desc    Mark book as returned
// @route   PUT /api/requests/:id/return
// @access  Private (Admin only)
const returnBook = async (req, res) => {
  try {
    const requestId = req.params.id;

    const request = await Request.findById(requestId)
      .populate('user')
      .populate('book');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'approved') {
      return res.status(400).json({ 
        message: 'Only approved requests can be marked as returned' 
      });
    }

    // Update book availability
    const book = await Book.findById(request.book._id);
    book.availableCopies += 1;
    
    // Remove from current borrowers
    book.currentBorrowers = book.currentBorrowers.filter(
      borrower => borrower.user.toString() !== request.user._id.toString()
    );
    
    await book.save();

    // Remove book from user's borrowed books
    await User.findByIdAndUpdate(
      request.user._id,
      { $pull: { borrowedBooks: request.book._id } }
    );

    // Update request status
    request.status = 'returned';
    request.returnedDate = new Date();
    await request.save();

    const updatedRequest = await Request.findById(requestId)
      .populate('user', 'name email')
      .populate('book', 'title author genre')
      .populate('approvedBy', 'name email');

    res.json({
      request: updatedRequest,
      message: 'Book returned successfully'
    });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: 'Server error processing return' });
  }
};

// @desc    Get request statistics (Admin dashboard)
// @route   GET /api/requests/stats
// @access  Private (Admin only)
const getRequestStats = async (req, res) => {
  try {
    const totalRequests = await Request.countDocuments();
    const pendingRequests = await Request.countDocuments({ status: 'pending' });
    const approvedRequests = await Request.countDocuments({ status: 'approved' });
    const rejectedRequests = await Request.countDocuments({ status: 'rejected' });
    const returnedRequests = await Request.countDocuments({ status: 'returned' });

    // Get overdue books
    const overdueRequests = await Request.find({
      status: 'approved',
      dueDate: { $lt: new Date() }
    })
      .populate('user', 'name email')
      .populate('book', 'title author')
      .sort({ dueDate: 1 });

    // Recent activities
    const recentActivities = await Request.find()
      .populate('user', 'name')
      .populate('book', 'title')
      .sort({ updatedAt: -1 })
      .limit(10);

    res.json({
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      returnedRequests,
      overdueRequests,
      recentActivities
    });
  } catch (error) {
    console.error('Get request stats error:', error);
    res.status(500).json({ message: 'Server error fetching statistics' });
  }
};

module.exports = {
  createBorrowRequest,
  getUserRequests,
  getAllRequests,
  updateRequestStatus,
  returnBook,
  getRequestStats
};