const Book = require('../models/Book');
const User = require('../models/User');
const Request = require('../models/Request');

// @desc    Get all books
// @route   GET /api/books
// @access  Public (anyone can view books)
const getBooks = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      genre, 
      author, 
      search,
      available 
    } = req.query;

    // Build filter object
    let filter = {};
    
    if (genre) filter.genre = new RegExp(genre, 'i');
    if (author) filter.author = new RegExp(author, 'i');
    if (available === 'true') filter.isAvailable = true;
    
    // Search in title, author, or genre
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { author: new RegExp(search, 'i') },
        { genre: new RegExp(search, 'i') }
      ];
    }

    const books = await Book.find(filter)
      .populate('addedBy', 'name email')
      .populate('currentBorrowers.user', 'name email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Book.countDocuments(filter);

    res.json({
      books,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Server error fetching books' });
  }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('addedBy', 'name email')
      .populate('currentBorrowers.user', 'name email');

    if (book) {
      res.json(book);
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error) {
    console.error('Get book by ID error:', error);
    res.status(500).json({ message: 'Server error fetching book' });
  }
};

// @desc    Create a new book
// @route   POST /api/books
// @access  Private (Admin only)
const createBook = async (req, res) => {
  try {
    const { 
      title, 
      author, 
      genre, 
      isbn, 
      description, 
      totalCopies = 1 
    } = req.body;

    // Validate required fields
    if (!title || !author || !genre) {
      return res.status(400).json({ 
        message: 'Please provide title, author, and genre' 
      });
    }

    // Check if book with same ISBN already exists
    if (isbn) {
      const existingBook = await Book.findOne({ isbn });
      if (existingBook) {
        return res.status(400).json({ 
          message: 'Book with this ISBN already exists' 
        });
      }
    }

    const book = await Book.create({
      title,
      author,
      genre,
      isbn,
      description,
      totalCopies,
      availableCopies: totalCopies,
      addedBy: req.user._id
    });

    const createdBook = await Book.findById(book._id)
      .populate('addedBy', 'name email');

    res.status(201).json({
      book: createdBook,
      message: 'Book created successfully'
    });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: 'Server error creating book' });
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private (Admin only)
const updateBook = async (req, res) => {
  try {
    const { 
      title, 
      author, 
      genre, 
      isbn, 
      description, 
      totalCopies 
    } = req.body;

    const book = await Book.findById(req.params.id);

    if (book) {
      // Check if ISBN is being changed and if it conflicts
      if (isbn && isbn !== book.isbn) {
        const existingBook = await Book.findOne({ isbn });
        if (existingBook) {
          return res.status(400).json({ 
            message: 'Another book with this ISBN already exists' 
          });
        }
      }

      book.title = title || book.title;
      book.author = author || book.author;
      book.genre = genre || book.genre;
      book.isbn = isbn || book.isbn;
      book.description = description || book.description;

      // Handle total copies update carefully
      if (totalCopies !== undefined) {
        const borrowedCopies = book.totalCopies - book.availableCopies;
        
        if (totalCopies < borrowedCopies) {
          return res.status(400).json({
            message: `Cannot reduce total copies below ${borrowedCopies} (currently borrowed copies)`
          });
        }

        book.availableCopies = totalCopies - borrowedCopies;
        book.totalCopies = totalCopies;
      }

      const updatedBook = await book.save();
      await updatedBook.populate('addedBy', 'name email');

      res.json({
        book: updatedBook,
        message: 'Book updated successfully'
      });
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ message: 'Server error updating book' });
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private (Admin only)
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (book) {
      // Check if book is currently borrowed
      if (book.currentBorrowers.length > 0) {
        return res.status(400).json({ 
          message: 'Cannot delete book that is currently borrowed' 
        });
      }

      // Check for pending requests
      const pendingRequests = await Request.find({ 
        book: req.params.id, 
        status: 'pending' 
      });

      if (pendingRequests.length > 0) {
        return res.status(400).json({ 
          message: 'Cannot delete book with pending borrow requests' 
        });
      }

      await Book.findByIdAndDelete(req.params.id);
      
      res.json({ message: 'Book deleted successfully' });
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Server error deleting book' });
  }
};

// @desc    Get books statistics (for admin dashboard)
// @route   GET /api/books/stats
// @access  Private (Admin only)
const getBooksStats = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const availableBooks = await Book.countDocuments({ isAvailable: true });
    const borrowedBooks = await Book.countDocuments({ isAvailable: false });
    
    // Get genre distribution
    const genreStats = await Book.aggregate([
      { $group: { _id: '$genre', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get most popular books (most borrowed)
    const popularBooks = await Request.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$book', borrowCount: { $sum: 1 } } },
      { $sort: { borrowCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'bookDetails'
        }
      },
      { $unwind: '$bookDetails' },
      {
        $project: {
          title: '$bookDetails.title',
          author: '$bookDetails.author',
          borrowCount: 1
        }
      }
    ]);

    res.json({
      totalBooks,
      availableBooks,
      borrowedBooks,
      genreStats,
      popularBooks
    });
  } catch (error) {
    console.error('Get books stats error:', error);
    res.status(500).json({ message: 'Server error fetching statistics' });
  }
};

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getBooksStats
};