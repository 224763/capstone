import React, { useState, useEffect } from 'react';
import { booksAPI, requestsAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    books: {},
    requests: {}
  });
  const [books, setBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Book form state
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    genre: '',
    isbn: '',
    description: '',
    totalCopies: 1
  });
  const [editingBook, setEditingBook] = useState(null);
  const [showBookForm, setShowBookForm] = useState(false);

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const [bookStats, requestStats] = await Promise.all([
        booksAPI.getBooksStats(),
        requestsAPI.getRequestsStats()
      ]);
      setStats({
        books: bookStats.data,
        requests: requestStats.data
      });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  // Fetch books
  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await booksAPI.getBooks({ limit: 50 });
      setBooks(response.data.books);
    } catch (err) {
      setError('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  // Fetch requests
  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await requestsAPI.getAllRequests({ limit: 50 });
      setRequests(response.data.requests);
    } catch (err) {
      setError('Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    if (activeTab === 'books') {
      fetchBooks();
    } else if (activeTab === 'requests') {
      fetchRequests();
    }
  }, [activeTab]);

  // Handle book form
  const handleBookSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await booksAPI.updateBook(editingBook._id, bookForm);
        setSuccess('Book updated successfully');
      } else {
        await booksAPI.createBook(bookForm);
        setSuccess('Book created successfully');
      }
      
      setBookForm({
        title: '',
        author: '',
        genre: '',
        isbn: '',
        description: '',
        totalCopies: 1
      });
      setEditingBook(null);
      setShowBookForm(false);
      fetchBooks();
      fetchStats();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save book');
    }
  };

  // Handle book delete
  const handleDeleteBook = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await booksAPI.deleteBook(bookId);
        setSuccess('Book deleted successfully');
        fetchBooks();
        fetchStats();
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete book');
      }
    }
  };

  // Handle request status update
  const handleRequestStatusUpdate = async (requestId, status, notes = '') => {
    try {
      await requestsAPI.updateRequestStatus(requestId, { status, notes });
      setSuccess(`Request ${status} successfully`);
      fetchRequests();
      fetchStats();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update request');
    }
  };

  // Handle return book
  const handleReturnBook = async (requestId) => {
    try {
      await requestsAPI.returnBook(requestId);
      setSuccess('Book returned successfully');
      fetchRequests();
      fetchStats();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process return');
    }
  };

  // Start editing book
  const startEditBook = (book) => {
    setBookForm({
      title: book.title,
      author: book.author,
      genre: book.genre,
      isbn: book.isbn || '',
      description: book.description || '',
      totalCopies: book.totalCopies
    });
    setEditingBook(book);
    setShowBookForm(true);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'returned':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage books, users, and borrow requests</p>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
            {success}
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-8" aria-label="Tabs">
            {[
              { id: 'overview', name: 'Overview' },
              { id: 'books', name: 'Manage Books' },
              { id: 'requests', name: 'Borrow Requests' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card">
                <div className="flex items-center">
                  <div className="p-3 bg-primary-100 rounded-lg">
                    <svg className="w-6 h-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Books</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.books.totalBooks || 0}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Available Books</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.books.availableBooks || 0}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.requests.pendingRequests || 0}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="p-3 bg-red-100 rounded-lg">
                    <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Borrowed Books</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.requests.approvedRequests || 0}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Overdue Books Alert */}
            {stats.requests.overdueRequests?.length > 0 && (
              <div className="card border-red-200 bg-red-50">
                <h3 className="text-lg font-semibold text-red-800 mb-4">⚠️ Overdue Books</h3>
                <div className="space-y-2">
                  {stats.requests.overdueRequests.slice(0, 5).map((request) => (
                    <div key={request._id} className="flex justify-between items-center text-sm">
                      <span className="text-red-700">
                        <strong>{request.book.title}</strong> - {request.user.name}
                      </span>
                      <span className="text-red-600 font-medium">
                        Due: {formatDate(request.dueDate)}
                      </span>
                    </div>
                  ))}
                  {stats.requests.overdueRequests.length > 5 && (
                    <p className="text-sm text-red-600">
                      ... and {stats.requests.overdueRequests.length - 5} more
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'books' && (
          <div className="space-y-6">
            {/* Add Book Button */}
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Manage Books</h2>
              <button
                onClick={() => {
                  setBookForm({
                    title: '',
                    author: '',
                    genre: '',
                    isbn: '',
                    description: '',
                    totalCopies: 1
                  });
                  setEditingBook(null);
                  setShowBookForm(true);
                }}
                className="btn-primary"
              >
                Add New Book
              </button>
            </div>

            {/* Book Form Modal */}
            {showBookForm && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                  <div className="mt-3">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      {editingBook ? 'Edit Book' : 'Add New Book'}
                    </h3>
                    <form onSubmit={handleBookSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Title *</label>
                        <input
                          type="text"
                          required
                          value={bookForm.title}
                          onChange={(e) => setBookForm({...bookForm, title: e.target.value})}
                          className="form-input mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Author *</label>
                        <input
                          type="text"
                          required
                          value={bookForm.author}
                          onChange={(e) => setBookForm({...bookForm, author: e.target.value})}
                          className="form-input mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Genre *</label>
                        <input
                          type="text"
                          required
                          value={bookForm.genre}
                          onChange={(e) => setBookForm({...bookForm, genre: e.target.value})}
                          className="form-input mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">ISBN</label>
                        <input
                          type="text"
                          value={bookForm.isbn}
                          onChange={(e) => setBookForm({...bookForm, isbn: e.target.value})}
                          className="form-input mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Total Copies</label>
                        <input
                          type="number"
                          min="1"
                          value={bookForm.totalCopies}
                          onChange={(e) => setBookForm({...bookForm, totalCopies: parseInt(e.target.value)})}
                          className="form-input mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                          rows="3"
                          value={bookForm.description}
                          onChange={(e) => setBookForm({...bookForm, description: e.target.value})}
                          className="form-input mt-1"
                        />
                      </div>
                      <div className="flex justify-end space-x-3 pt-4">
                        <button
                          type="button"
                          onClick={() => setShowBookForm(false)}
                          className="btn-secondary"
                        >
                          Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                          {editingBook ? 'Update' : 'Create'} Book
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* Books Table */}
            <div className="card">
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Book Details
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Copies
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {books.map((book) => (
                        <tr key={book._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{book.title}</div>
                              <div className="text-sm text-gray-500">by {book.author}</div>
                              <div className="text-xs text-primary-600">{book.genre}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {book.availableCopies} / {book.totalCopies}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              book.isAvailable 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {book.isAvailable ? 'Available' : 'Not Available'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            <button
                              onClick={() => startEditBook(book)}
                              className="text-primary-600 hover:text-primary-900"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteBook(book._id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Borrow Requests</h2>
            
            <div className="card">
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          User & Book
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Request Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Due Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {requests.map((request) => (
                        <tr key={request._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {request.user.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {request.book.title} by {request.book.author}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                              {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(request.requestDate)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {request.dueDate ? formatDate(request.dueDate) : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {request.status === 'pending' && (
                              <div className="space-x-2">
                                <button
                                  onClick={() => handleRequestStatusUpdate(request._id, 'approved')}
                                  className="text-green-600 hover:text-green-900"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleRequestStatusUpdate(request._id, 'rejected')}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                            {request.status === 'approved' && (
                              <button
                                onClick={() => handleReturnBook(request._id)}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                Mark Returned
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;