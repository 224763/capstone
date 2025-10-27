# BookMate Backend

This is the backend API server for the BookMate Digital Library Management System.

## 🚀 Quick Start

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configurations
```

3. Start the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📝 Environment Variables

Create a `.env` file with the following variables:

```
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/bookmate?retryWrites=true&w=majority
```

## 📚 API Documentation

### Base URL: `http://localhost:5000/api`

### Authentication Endpoints:

#### POST /auth/register
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user" // optional, defaults to "user"
}
```

#### POST /auth/login
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET /auth/profile
Get current user profile (requires authentication)

#### PUT /auth/profile
Update user profile (requires authentication)

### Book Endpoints:

#### GET /books
Get all books with optional filters
Query parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search in title, author, genre
- `genre`: Filter by genre
- `author`: Filter by author
- `available`: Filter available books only (true/false)

#### GET /books/:id
Get single book by ID

#### POST /books (Admin only)
Create new book
```json
{
  "title": "Book Title",
  "author": "Author Name",
  "genre": "Fiction",
  "isbn": "978-0123456789",
  "description": "Book description",
  "totalCopies": 5
}
```

#### PUT /books/:id (Admin only)
Update book

#### DELETE /books/:id (Admin only)
Delete book

### Request Endpoints:

#### POST /requests
Create borrow request
```json
{
  "bookId": "book_id_here",
  "notes": "Optional notes"
}
```

#### GET /requests/my-requests
Get current user's requests

#### GET /requests (Admin only)
Get all borrow requests

#### PUT /requests/:id/status (Admin only)
Update request status
```json
{
  "status": "approved", // or "rejected"
  "notes": "Optional admin notes"
}
```

#### PUT /requests/:id/return (Admin only)
Mark book as returned

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## 📊 Database Models

### User
- name: String (required)
- email: String (required, unique)
- password: String (required, hashed)
- role: String ('user' | 'admin')
- borrowedBooks: Array of Book IDs

### Book
- title: String (required)
- author: String (required)
- genre: String (required)
- isbn: String (unique)
- description: String
- totalCopies: Number
- availableCopies: Number
- isAvailable: Boolean (computed)
- currentBorrowers: Array of borrower objects
- addedBy: User ID

### Request
- user: User ID (required)
- book: Book ID (required)
- status: String ('pending' | 'approved' | 'rejected' | 'returned')
- requestDate: Date
- approvedDate: Date
- dueDate: Date
- returnedDate: Date
- approvedBy: User ID
- notes: String

## 🛡️ Middleware

### Authentication Middleware
- `protect`: Verifies JWT token and sets req.user
- `admin`: Ensures user has admin role
- `adminOrSelf`: Allows admin or resource owner access

## ⚡ Scripts

- `npm start`: Start production server
- `npm run dev`: Start development server with nodemon

## 🗄️ Dependencies

- express: Web framework
- mongoose: MongoDB ODM
- bcryptjs: Password hashing
- jsonwebtoken: JWT authentication
- cors: Cross-origin resource sharing
- dotenv: Environment variable management