# BookMate - Digital Library Management System

BookMate is a comprehensive Digital Library Management System built with the MERN stack (MongoDB, Express, React, Node.js). It provides a modern, user-friendly interface for managing library operations including book management, user authentication, borrow requests, and admin oversight.

## 🚀 Features

### For Users:
- **User Registration & Authentication** - Secure JWT-based authentication
- **Browse Books** - Search and filter books by title, author, or genre
- **Borrow Requests** - Request to borrow available books
- **Personal Dashboard** - View borrowed books, request history, and due dates
- **Overdue Notifications** - Visual indicators for overdue books

### For Administrators:
- **Book Management** - Add, edit, and delete books from the library
- **Request Management** - Approve or reject borrow requests
- **Return Processing** - Mark books as returned and update availability
- **Dashboard Analytics** - View statistics and overdue books
- **User Oversight** - Monitor all library activities

## 🛠️ Technology Stack

### Backend:
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication and authorization
- **bcryptjs** - Password encryption

### Frontend:
- **React** - Frontend framework
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Tailwind CSS** - Styling and responsive design
- **Context API** - State management for authentication

## 📁 Project Structure

```
BookMate/
├── backend/
│   ├── server.js              # Express server setup
│   ├── config/
│   │   └── database.js        # MongoDB connection
│   ├── models/
│   │   ├── User.js           # User schema
│   │   ├── Book.js           # Book schema
│   │   └── Request.js        # Borrow request schema
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   ├── bookController.js  # Book management
│   │   └── requestController.js # Request handling
│   ├── routes/
│   │   ├── auth.js           # Auth routes
│   │   ├── books.js          # Book routes
│   │   └── requests.js       # Request routes
│   ├── middleware/
│   │   └── auth.js           # JWT middleware
│   ├── package.json
│   └── .env
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js         # Navigation component
    │   │   ├── BookList.js       # Book display component
    │   │   └── ProtectedRoute.js # Route protection
    │   ├── pages/
    │   │   ├── Home.js           # Landing page
    │   │   ├── Login.js          # Login form
    │   │   ├── Register.js       # Registration form
    │   │   ├── Dashboard.js      # User dashboard
    │   │   └── AdminDashboard.js # Admin panel
    │   ├── services/
    │   │   ├── api.js            # API service layer
    │   │   └── AuthContext.js    # Authentication context
    │   ├── App.js               # Main app component
    │   ├── index.js             # Entry point
    │   └── index.css            # Global styles
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

## 🔧 Installation & Setup

### Prerequisites:
- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB
- npm or yarn package manager

### Backend Setup:

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Update the `.env` file with your configurations:
```
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
MONGODB_URI=mongodb+srv://rosmariya_db_user:csesahrdaya1@cluster.xbtksm0.mongodb.net/bookmate?retryWrites=true&w=majority&appName=Cluster0
```

4. Start the development server:
```bash
# Development mode with auto-reload
npm run dev

# Or production mode
npm start
```

The backend will be running on `http://localhost:5000`

### Frontend Setup:

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will be running on `http://localhost:3000`

## 📚 API Endpoints

### Authentication Routes:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (Protected)
- `PUT /api/auth/profile` - Update user profile (Protected)

### Book Routes:
- `GET /api/books` - Get all books (Public)
- `GET /api/books/:id` - Get single book (Public)
- `POST /api/books` - Create book (Admin only)
- `PUT /api/books/:id` - Update book (Admin only)
- `DELETE /api/books/:id` - Delete book (Admin only)
- `GET /api/books/admin/stats` - Get book statistics (Admin only)

### Request Routes:
- `POST /api/requests` - Create borrow request (User)
- `GET /api/requests/my-requests` - Get user's requests (User)
- `GET /api/requests` - Get all requests (Admin only)
- `PUT /api/requests/:id/status` - Update request status (Admin only)
- `PUT /api/requests/:id/return` - Mark book as returned (Admin only)
- `GET /api/requests/admin/stats` - Get request statistics (Admin only)

## 🔐 Authentication & Authorization

The system uses JWT (JSON Web Tokens) for authentication:

### User Roles:
- **User**: Can browse books, create borrow requests, view personal dashboard
- **Admin**: All user permissions plus book management and request approval

### Security Features:
- Password hashing with bcryptjs
- JWT token expiration (30 days)
- Protected routes with middleware
- Role-based access control
- Automatic token refresh on API calls

## 💾 Database Schema

### User Model:
```javascript
{
  name: String (required)
  email: String (required, unique)
  password: String (required, hashed)
  role: String (enum: ['user', 'admin'], default: 'user')
  borrowedBooks: [ObjectId] (references Book)
  timestamps: true
}
```

### Book Model:
```javascript
{
  title: String (required)
  author: String (required)
  genre: String (required)
  isbn: String (unique, optional)
  description: String (optional)
  totalCopies: Number (default: 1)
  availableCopies: Number (default: 1)
  isAvailable: Boolean (computed)
  currentBorrowers: [Object] (user references with dates)
  addedBy: ObjectId (references User)
  timestamps: true
}
```

### Request Model:
```javascript
{
  user: ObjectId (references User, required)
  book: ObjectId (references Book, required)
  status: String (enum: ['pending', 'approved', 'rejected', 'returned'])
  requestDate: Date (default: now)
  approvedDate: Date (optional)
  dueDate: Date (optional)
  returnedDate: Date (optional)
  approvedBy: ObjectId (references User)
  notes: String (optional)
  timestamps: true
}
```

## 🎨 UI/UX Features

### Design System:
- **Tailwind CSS** for modern, responsive design
- **Custom component library** with reusable styles
- **Consistent color scheme** with primary blue theme
- **Mobile-first approach** for all devices

### User Experience:
- **Intuitive navigation** with role-based menus
- **Real-time feedback** with success/error messages
- **Loading states** for better user experience
- **Search and filtering** capabilities
- **Pagination** for large datasets

## 🚦 Getting Started

### For Library Users:
1. Register for an account or use demo credentials
2. Browse the available books using search and filters
3. Click "Request to Borrow" on any available book
4. Track your requests and borrowed books in your dashboard
5. Return books before the due date to avoid overdue status

### For Library Administrators:
1. Register with admin role or use demo admin credentials
2. Access the admin dashboard to view statistics
3. Add new books to the library collection
4. Review and approve/reject borrow requests
5. Process book returns and manage overdue books

### Demo Credentials:
- **Admin**: admin@bookmate.com / admin123
- **User**: user@bookmate.com / user123

## 🔮 Future Enhancements

### Planned Features:
- **Email Notifications** - Automated reminders for due dates
- **Advanced Search** - Full-text search with Elasticsearch
- **Book Reservations** - Queue system for popular books
- **Digital Books** - PDF/eBook integration
- **Mobile App** - React Native companion app
- **Analytics Dashboard** - Advanced reporting for admins
- **Fine Management** - Late fee calculation and tracking
- **Book Reviews** - User rating and review system

### Technical Improvements:
- **Caching** - Redis for better performance
- **File Upload** - Book cover image uploads
- **Testing** - Comprehensive test suite
- **Documentation** - Swagger API documentation
- **Deployment** - Docker containerization
- **Monitoring** - Application performance monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Developer

Created with ❤️ by the BookMate Development Team

---

**BookMate** - Making library management simple and efficient! 📚✨