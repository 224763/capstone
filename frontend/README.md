# BookMate Frontend

This is the React frontend application for the BookMate Digital Library Management System.

## 🚀 Quick Start

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000`

## 📁 Project Structure

```
src/
├── components/
│   ├── Navbar.js           # Navigation component
│   ├── BookList.js         # Book display and search
│   └── ProtectedRoute.js   # Route protection components
├── pages/
│   ├── Home.js            # Landing page
│   ├── Login.js           # Login form
│   ├── Register.js        # Registration form
│   ├── Dashboard.js       # User dashboard
│   └── AdminDashboard.js  # Admin panel
├── services/
│   ├── api.js             # API service layer
│   └── AuthContext.js     # Authentication context
├── App.js                 # Main app component
├── index.js              # Entry point
└── index.css              # Global styles with Tailwind
```

## 🎨 Styling

This project uses **Tailwind CSS** for styling with custom utility classes:

### Custom Classes:
- `.btn-primary`: Primary button style
- `.btn-secondary`: Secondary button style
- `.btn-success`: Success button style
- `.btn-danger`: Danger button style
- `.card`: Card container style
- `.form-input`: Form input style

### Color Scheme:
- Primary: Blue (primary-600, primary-700, etc.)
- Success: Green
- Warning: Yellow
- Danger: Red
- Neutral: Gray

## 🔐 Authentication Flow

The app uses React Context for state management:

### AuthContext provides:
- `user`: Current user object
- `token`: JWT token
- `isAuthenticated`: Boolean auth status
- `loading`: Loading state
- `error`: Error messages
- `login(credentials)`: Login function
- `register(userData)`: Registration function
- `logout()`: Logout function
- `clearError()`: Clear error function

### Route Protection:
- `ProtectedRoute`: Requires authentication
- `AdminRoute`: Requires admin role
- `GuestRoute`: Redirects if authenticated

## 📱 Pages & Components

### Home Page (`/`)
- Landing page with features overview
- Call-to-action buttons
- Public access

### Authentication Pages
- **Login** (`/login`): User login form with demo credentials
- **Register** (`/register`): User registration with role selection

### User Dashboard (`/dashboard`)
- **Browse Books**: Search, filter, and request books
- **My Requests**: View all borrow requests and their status
- **Borrowed Books**: Currently borrowed books with due dates

### Admin Dashboard (`/admin`)
- **Overview**: Statistics and overdue books alert
- **Manage Books**: Add, edit, delete books
- **Borrow Requests**: Approve/reject requests, process returns

### Components

#### BookList
- Displays books in a responsive grid
- Search and filter functionality
- Pagination support
- Borrow request integration

#### Navbar
- Role-based navigation
- User profile display
- Logout functionality

## 🔄 API Integration

The app uses Axios for HTTP requests with:

### API Service (`services/api.js`)
- Centralized API configuration
- Automatic token attachment
- Response/request interceptors
- Organized by feature (auth, books, requests)

### Features:
- Automatic token refresh
- Error handling and redirects
- Base URL configuration
- Request/response logging

## 📊 State Management

### Authentication State:
Managed by React Context with useReducer for complex state transitions:

```javascript
{
  user: null | Object,
  token: null | String,
  isAuthenticated: Boolean,
  loading: Boolean,
  error: null | String
}
```

### Local State:
Components use useState for:
- Form data
- Loading states
- Error messages
- UI state (modals, tabs, etc.)

## 🎯 Key Features

### User Experience:
- **Responsive Design**: Mobile-first approach
- **Real-time Updates**: Instant feedback on actions
- **Loading States**: Skeleton screens and spinners
- **Error Handling**: User-friendly error messages
- **Form Validation**: Client-side validation with feedback

### Performance:
- **Code Splitting**: Route-based splitting
- **Lazy Loading**: Images and components
- **Efficient Re-renders**: Optimized with React hooks
- **Caching**: API response caching

## 🛠️ Development Tools

### Scripts:
- `npm start`: Development server
- `npm build`: Production build
- `npm test`: Run tests
- `npm eject`: Eject from Create React App

### Configuration:
- **Tailwind CSS**: `tailwind.config.js`
- **PostCSS**: `postcss.config.js`
- **Proxy**: API proxy in `package.json`

## 🔧 Customization

### Tailwind Configuration:
Extend the theme in `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        50: '#eff6ff',
        // ... color scale
        900: '#1e3a8a',
      }
    }
  }
}
```

### API Configuration:
Update base URL in `services/api.js`:

```javascript
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  // ... config
});
```

## 📱 Responsive Design

The app is fully responsive with breakpoints:
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

## 🚀 Deployment

### Build for Production:
```bash
npm run build
```

### Environment Variables:
Create `.env` file:
```
REACT_APP_API_URL=https://your-api-domain.com/api
```

### Deployment Options:
- **Netlify**: Automatic deployments from Git
- **Vercel**: Serverless deployment
- **AWS S3**: Static hosting
- **Docker**: Containerized deployment

## 🧪 Testing

### Test Structure:
```
src/__tests__/
├── components/
├── pages/
└── services/
```

### Testing Libraries:
- Jest: Test runner
- React Testing Library: Component testing
- MSW: API mocking

## 📦 Dependencies

### Production:
- react: UI library
- react-dom: DOM renderer
- react-router-dom: Client-side routing
- axios: HTTP client

### Development:
- tailwindcss: CSS framework
- postcss: CSS processor
- autoprefixer: CSS vendor prefixing

## 🔮 Future Enhancements

- **PWA**: Progressive Web App features
- **Offline Support**: Cache management
- **Push Notifications**: Real-time updates
- **Dark Mode**: Theme switching
- **Internationalization**: Multi-language support