import React, { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { authStore } from '../../stores/authStore';

interface AdminLayoutProps {
  children?: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = authStore();

  const navigation = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: '📊',
      current: location.pathname === '/admin',
    },
    {
      name: 'Rooms',
      href: '/admin/rooms',
      icon: '🏨',
      current: location.pathname.startsWith('/admin/rooms'),
    },
    {
      name: 'Bookings',
      href: '/admin/bookings',
      icon: '📅',
      current: location.pathname.startsWith('/admin/bookings'),
    },
    {
      name: 'Users',
      href: '/admin/users',
      icon: '👥',
      current: location.pathname.startsWith('/admin/users'),
    },
    {
      name: 'Reviews',
      href: '/admin/reviews',
      icon: '⭐',
      current: location.pathname.startsWith('/admin/reviews'),
    },
  ];

  const handleLogout = () => {
    authStore.getState().logout();
    navigate('/login');
  };

  const handleBackToSite = () => {
    navigate('/');
  };

  const getCurrentPageName = () => {
    const currentNav = navigation.find(item => item.current);
    return currentNav?.name || 'Dashboard';
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-mushroom-50 via-forest-50 to-mushroom-100">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/95 backdrop-blur-sm shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 bg-gradient-to-r from-mushroom-600 to-forest-600">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🍄</span>
              <span className="text-white font-display text-lg font-bold">Mushroom Admin</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white hover:text-mushroom-200 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  item.current
                    ? 'bg-gradient-to-r from-mushroom-500 to-forest-500 text-white shadow-lg transform scale-105'
                    : 'text-gray-700 hover:bg-mushroom-100 hover:text-mushroom-700 hover:transform hover:scale-105'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="text-lg mr-3">{item.icon}</span>
                {item.name}
                {item.current && (
                  <span className="ml-auto">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Quick Actions */}
          <div className="px-4 py-4 border-t border-gray-200">
            <div className="space-y-2">
              <Link
                to="/admin/rooms/new"
                className="flex items-center w-full px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="mr-2">➕</span>
                Add Room
              </Link>
              <button
                onClick={handleBackToSite}
                className="flex items-center w-full px-4 py-2 text-sm font-medium text-mushroom-700 bg-mushroom-100 hover:bg-mushroom-200 rounded-lg transition-colors"
              >
                <span className="mr-2">🏠</span>
                Back to Site
              </button>
            </div>
          </div>

          {/* User info */}
          <div className="p-4 border-t border-gray-200 bg-gray-50/50">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-mushroom-500 to-forest-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                {user?.fullName?.charAt(0) || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.fullName || 'Admin'}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.email || 'admin@mushroom.com'}
                </p>
                <div className="flex items-center mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1 animate-pulse"></span>
                    Online
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200 hover:border-red-300"
            >
              <span className="mr-2">🚪</span>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-white/90 backdrop-blur-sm shadow-sm border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="flex items-center space-x-3">
              <div className="text-2xl">{navigation.find(item => item.current)?.icon || '📊'}</div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {getCurrentPageName()}
                </h1>
                <p className="text-sm text-gray-500 hidden md:block">
                  Mushroom Homestay Admin Panel
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg relative transition-colors">
              <span className="text-lg">🔔</span>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
            </button>

            {/* Settings */}
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <span className="text-lg">⚙️</span>
            </button>

            {/* User Avatar */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-mushroom-500 to-forest-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {user?.fullName?.charAt(0) || 'A'}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-900">
                  {user?.fullName || 'Admin'}
                </p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          {children || <Outlet />}
        </main>

        {/* Footer */}
        <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 px-6 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="text-lg">🍄</span>
              <span>© 2024 Mushroom Homestay Admin Panel</span>
            </div>
            <div className="flex items-center space-x-4 mt-2 sm:mt-0">
              <span className="text-xs text-gray-500">Version 1.0.0</span>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-gray-500">System Online</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;