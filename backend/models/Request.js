const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'returned'],
    default: 'pending'
  },
  requestDate: {
    type: Date,
    default: Date.now
  },
  approvedDate: {
    type: Date
  },
  dueDate: {
    type: Date
  },
  returnedDate: {
    type: Date
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Admin who approved/rejected the request
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
requestSchema.index({ user: 1, book: 1 });
requestSchema.index({ status: 1 });

// Prevent duplicate pending requests for the same book by the same user
requestSchema.index(
  { user: 1, book: 1, status: 1 }, 
  { 
    unique: true, 
    partialFilterExpression: { status: 'pending' }
  }
);

// Virtual to check if request is overdue
requestSchema.virtual('isOverdue').get(function() {
  if (this.status === 'approved' && this.dueDate) {
    return new Date() > this.dueDate;
  }
  return false;
});

// Calculate due date when request is approved (14 days from approval)
requestSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'approved' && !this.dueDate) {
    this.approvedDate = new Date();
    this.dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days
  }
  next();
});

module.exports = mongoose.model('Request', requestSchema);