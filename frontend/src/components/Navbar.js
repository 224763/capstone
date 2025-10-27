import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import Toast from './Toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
    setShowToast(true);
    navigate('/');
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Get user initials for avatar
  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <nav className="bg-primary-600 shadow-lg relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <svg className="h-8 w-8 text-white mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span className="text-white text-xl font-bold">BookMate</span>
            </Link>
          </div>

          {/* Navigation Items */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {/* Navigation Links */}
                <Link
                  to="/dashboard"
                  className="text-white hover:text-primary-200 px-3 py-2 rounded-md text-sm font-medium transition duration-150 hidden sm:block"
                >
                  Dashboard
                </Link>
                
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="text-white hover:text-primary-200 px-3 py-2 rounded-md text-sm font-medium transition duration-150 hidden sm:block"
                  >
                    Admin Panel
                  </Link>
                )}

                {/* Logout Button - Always Visible */}
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-150"
                >
                  Logout
                </button>

                {/* User Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={toggleDropdown}
                    className="flex items-center space-x-2 text-white hover:text-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-primary-600 rounded-lg p-1 transition duration-150"
                  >
                    {/* User Avatar */}
                    <div className="h-8 w-8 bg-primary-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                      {getUserInitials(user.name)}
                    </div>
                    
                    {/* User Info - Hidden on mobile */}
                    <div className="hidden md:flex flex-col items-start">
                      <span className="text-sm font-medium">
                        {user.name || 'User'}
                      </span>
                      <span className="text-xs text-primary-200">
                        {user.email || 'user@example.com'}
                      </span>
                    </div>

                    {/* Role Badge */}
                    {user.role === 'admin' && (
                      <span className="bg-yellow-500 text-yellow-900 text-xs px-2 py-1 rounded-full font-medium">
                        Admin
                      </span>
                    )}

                    {/* Dropdown Arrow */}
                    <svg 
                      className={`h-4 w-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                      <div className="py-1">
                        {/* User Info in Dropdown - Visible on mobile */}
                        <div className="md:hidden px-4 py-3 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-900">{user.name || 'User'}</p>
                          <p className="text-sm text-gray-500">{user.email || 'user@example.com'}</p>
                        </div>

                        {/* Mobile Navigation Links */}
                        <div className="sm:hidden">
                          <Link
                            to="/dashboard"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => setIsDropdownOpen(false)}
                          >
                            📊 Dashboard
                          </Link>
                          {user.role === 'admin' && (
                            <Link
                              to="/admin"
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              onClick={() => setIsDropdownOpen(false)}
                            >
                              ⚙️ Admin Panel
                            </Link>
                          )}
                          <hr className="my-1" />
                        </div>

                        {/* Profile Actions */}
                        <Link
                          to="/profile"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          👤 View Profile
                        </Link>
                        
                        <button
                          onClick={handleLogout}
                          className="block w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50 hover:text-red-900"
                        >
                          🚪 Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-white hover:text-primary-200 px-3 py-2 rounded-md text-sm font-medium transition duration-150"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-700 hover:bg-primary-800 text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Overlay to close dropdown when clicking outside */}
      {isDropdownOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsDropdownOpen(false)}
        ></div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <Toast 
          message="You have been successfully logged out!" 
          type="success" 
          duration={3000}
          onClose={() => setShowToast(false)} 
        />
      )}
    </nav>
  );
};

export default Navbar;