import React, { useState, useEffect } from 'react';
import { booksAPI } from '../services/api';

const BookCard = ({ book, onBorrowRequest, currentUser, userRequests = [] }) => {
  // Check if user has pending or approved request for this book
  const hasExistingRequest = userRequests.some(
    req => req.book._id === book._id && ['pending', 'approved'].includes(req.status)
  );

  const handleBorrowClick = () => {
    if (onBorrowRequest) {
      onBorrowRequest(book._id);
    }
  };

  return (
    <div className="card hover:shadow-lg transition-shadow duration-300">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{book.title}</h3>
          <p className="text-sm text-gray-600 mb-1">by {book.author}</p>
          <p className="text-xs text-primary-600 font-medium mb-2">{book.genre}</p>
        </div>
        <div className="flex flex-col items-end">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
            book.isAvailable 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {book.isAvailable ? 'Available' : 'Not Available'}
          </span>
        </div>
      </div>

      {book.description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-3">{book.description}</p>
      )}

      <div className="flex justify-between items-center text-xs text-gray-500 mb-4">
        <span>Total Copies: {book.totalCopies}</span>
        <span>Available: {book.availableCopies}</span>
      </div>

      {currentUser && (
        <div className="pt-4 border-t border-gray-200">
          {hasExistingRequest ? (
            <p className="text-sm text-yellow-600 font-medium">
              {userRequests.find(req => req.book._id === book._id)?.status === 'pending' 
                ? 'Request Pending' 
                : 'Currently Borrowed'}
            </p>
          ) : (
            <button
              onClick={handleBorrowClick}
              disabled={!book.isAvailable}
              className={`w-full py-2 px-4 rounded text-sm font-medium transition duration-300 ${
                book.isAvailable
                  ? 'btn-primary'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {book.isAvailable ? 'Request to Borrow' : 'Not Available'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const BookList = ({ currentUser, onBorrowRequest, userRequests }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    genre: '',
    author: '',
    available: false,
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });

  // Fetch books
  const fetchBooks = async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 12,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value !== '' && value !== false)
        )
      };

      const response = await booksAPI.getBooks(params);
      setBooks(response.data.books);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total
      });
      setError(null);
    } catch (err) {
      setError('Failed to fetch books');
      console.error('Fetch books error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      search: '',
      genre: '',
      author: '',
      available: false,
    });
  };

  // Handle pagination
  const handlePageChange = (page) => {
    fetchBooks(page);
  };

  if (loading && books.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Search & Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Books
            </label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Title, author, or genre..."
              className="form-input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Genre
            </label>
            <input
              type="text"
              name="genre"
              value={filters.genre}
              onChange={handleFilterChange}
              placeholder="e.g. Fiction, Science"
              className="form-input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Author
            </label>
            <input
              type="text"
              name="author"
              value={filters.author}
              onChange={handleFilterChange}
              placeholder="Author name"
              className="form-input"
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="available"
                checked={filters.available}
                onChange={handleFilterChange}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">Available only</span>
            </label>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={clearFilters}
            className="btn-secondary text-sm"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Results Summary */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">
          Showing {books.length} of {pagination.total} books
        </p>
        {pagination.totalPages > 1 && (
          <p className="text-sm text-gray-600">
            Page {pagination.currentPage} of {pagination.totalPages}
          </p>
        )}
      </div>

      {/* Books Grid */}
      {books.length === 0 ? (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No books found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search criteria or clear filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              currentUser={currentUser}
              onBorrowRequest={onBorrowRequest}
              userRequests={userRequests}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage === 1}
            className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          {[...Array(pagination.totalPages)].map((_, index) => {
            const page = index + 1;
            return (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-2 text-sm font-medium rounded-md ${
                  page === pagination.currentPage
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            );
          })}
          
          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage === pagination.totalPages}
            className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default BookList;