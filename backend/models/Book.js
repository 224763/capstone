const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a book title'],
    trim: true
  },
  author: {
    type: String,
    required: [true, 'Please provide the author name'],
    trim: true
  },
  genre: {
    type: String,
    required: [true, 'Please provide the book genre'],
    trim: true
  },
  isbn: {
    type: String,
    unique: true,
    sparse: true // Allows multiple documents to have null/undefined ISBN
  },
  description: {
    type: String,
    trim: true
  },
  totalCopies: {
    type: Number,
    required: true,
    default: 1,
    min: 0
  },
  availableCopies: {
    type: Number,
    required: true,
    default: 1,
    min: 0
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  // Track who currently has borrowed this book
  currentBorrowers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    borrowDate: {
      type: Date,
      default: Date.now
    },
    dueDate: {
      type: Date,
      default: function() {
        // Default due date is 14 days from borrow date
        return new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      }
    }
  }],
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Update availability based on available copies
bookSchema.pre('save', function(next) {
  this.isAvailable = this.availableCopies > 0;
  next();
});

// Virtual for checking if book is completely unavailable
bookSchema.virtual('isFullyBorrowed').get(function() {
  return this.availableCopies === 0;
});

module.exports = mongoose.model('Book', bookSchema);