import React, { useState, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authStore } from '../../stores/authStore';
import { useLogout } from '../../hooks/useAuth';
import { useDebounce } from '../../utils/performance';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = authStore();
  const { mutate: logout } = useLogout();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Debounced menu toggle to prevent rapid clicking
  const debouncedToggleMenu = useDebounce(() => {
    setIsMenuOpen(prev => !prev);
  }, 100);

  const handleLogout = useCallback(() => {
    logout();
    setIsProfileMenuOpen(false);
    navigate('/');
  }, [logout, navigate]);

  const isActivePath = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const navLinks = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/rooms', label: 'Rooms', icon: '🏨' },
    ...(isAuthenticated ? [
      { path: '/bookings', label: 'My Bookings', icon: '📅' },
      ...(user?.role === 'ADMIN' ? [
        { path: '/admin', label: 'Admin', icon: '⚙️' }
      ] : [])
    ] : [])
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-mushroom-200 shadow-lg">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-2 group"
          >
            <div className="text-3xl group-hover:animate-wiggle transition-transform">🍄</div>
            <div className="font-display text-xl text-mushroom-700 group-hover:text-mushroom-600 transition-colors">
              Mushroom Homestay
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg font-mushroom transition-all duration-200 ${
                  isActivePath(link.path)
                    ? 'bg-mushroom-100 text-mushroom-700 shadow-md'
                    : 'text-gray-600 hover:text-mushroom-600 hover:bg-mushroom-50'
                }`}
              >
                <span className="text-lg">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>

          {/* User Menu / Auth Buttons */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 p-2 rounded-lg bg-mushroom-100 hover:bg-mushroom-200 transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-mushroom-400 to-mushroom-600 rounded-full flex items-center justify-center text-white font-bold">
                    {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:block font-mushroom text-mushroom-700">
                    {user?.fullName || 'User'}
                  </span>
                  <svg 
                    className={`w-4 h-4 text-mushroom-600 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Profile Dropdown */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-mushroom-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-mushroom-100">
                      <p className="text-sm font-mushroom text-mushroom-700">{user?.fullName}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                      <p className="text-xs text-forest-600 font-semibold">
                        🍄 {user?.loyaltyPoints || 0} points
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-mushroom-50 transition-colors"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      👤 Profile
                    </Link>
                    <Link
                      to="/bookings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-mushroom-50 transition-colors"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      📅 My Bookings
                    </Link>
                    {user?.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-mushroom-50 transition-colors"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        ⚙️ Admin Panel
                      </Link>
                    )}
                    <hr className="my-2 border-mushroom-100" />
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-mushroom-600 hover:text-mushroom-700 font-mushroom transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-mushroom-500 hover:bg-mushroom-600 text-white rounded-lg font-mushroom transition-colors shadow-md hover:shadow-lg"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={debouncedToggleMenu}
              className="md:hidden p-2 rounded-lg text-mushroom-600 hover:bg-mushroom-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-mushroom-200">
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-mushroom transition-colors ${
                    isActivePath(link.path)
                      ? 'bg-mushroom-100 text-mushroom-700'
                      : 'text-gray-600 hover:text-mushroom-600 hover:bg-mushroom-50'
                  }`}
                >
                  <span className="text-lg">{link.icon}</span>
                  <span>{link.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Click outside to close menus */}
      {(isMenuOpen || isProfileMenuOpen) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setIsMenuOpen(false);
            setIsProfileMenuOpen(false);
          }}
        />
      )}
    </header>
  );
};

export default React.memo(Header);