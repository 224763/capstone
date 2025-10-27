import axios from 'axios';

// Create axios instance with base configuration
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token to requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect to login if we have a 401 and we're not already on login page
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API calls
export const authAPI = {
  // Register new user
  register: (userData) => API.post('/auth/register', userData),
  
  // Login user
  login: (credentials) => API.post('/auth/login', credentials),
  
  // Get user profile
  getProfile: () => API.get('/auth/profile'),
  
  // Update user profile
  updateProfile: (userData) => API.put('/auth/profile', userData),
};

// Books API calls
export const booksAPI = {
  // Get all books with filters
  getBooks: (params = {}) => API.get('/books', { params }),
  
  // Get single book
  getBook: (id) => API.get(`/books/${id}`),
  
  // Create new book (admin only)
  createBook: (bookData) => API.post('/books', bookData),
  
  // Update book (admin only)
  updateBook: (id, bookData) => API.put(`/books/${id}`, bookData),
  
  // Delete book (admin only)
  deleteBook: (id) => API.delete(`/books/${id}`),
  
  // Get books statistics (admin only)
  getBooksStats: () => API.get('/books/admin/stats'),
};

// Requests API calls
export const requestsAPI = {
  // Create borrow request
  createRequest: (requestData) => API.post('/requests', requestData),
  
  // Get user's requests
  getUserRequests: (params = {}) => API.get('/requests/my-requests', { params }),
  
  // Get all requests (admin only)
  getAllRequests: (params = {}) => API.get('/requests', { params }),
  
  // Update request status (admin only)
  updateRequestStatus: (id, statusData) => API.put(`/requests/${id}/status`, statusData),
  
  // Mark book as returned (admin only)
  returnBook: (id) => API.put(`/requests/${id}/return`),
  
  // Get requests statistics (admin only)
  getRequestsStats: () => API.get('/requests/admin/stats'),
};

export default API;