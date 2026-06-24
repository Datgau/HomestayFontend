import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, endpoints, handleApiResponse } from '../../config/api';
import { DashboardResponse } from '../../types/api';
import { usePerformanceMonitor } from '../../utils/performance';

const AdminDashboard: React.FC = () => {
  usePerformanceMonitor('AdminDashboard');
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: async (): Promise<DashboardResponse> => {
      const response = await api.get(endpoints.admin.dashboard);
      return handleApiResponse(response);
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const StatCard = ({ title, value, icon, trend, color, isLoading }: {
    title: string;
    value: string | number;
    icon: string;
    trend?: { value: number; isPositive: boolean };
    color: string;
    isLoading: boolean;
  }) => (
    <div className={`bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 ${color}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="text-3xl opacity-80">{icon}</div>
        {trend && (
          <div className={`flex items-center text-sm font-semibold ${
            trend.isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            <span className="mr-1">{trend.isPositive ? '↗️' : '↘️'}</span>
            {Math.abs(trend.value)}%
          </div>
        )}
      </div>
      <div className="mb-2">
        <div className="text-2xl font-bold text-gray-900 mb-1">
          {isLoading ? (
            <div className="animate-pulse bg-gray-300 h-8 w-20 rounded"></div>
          ) : (
            value
          )}
        </div>
        <div className="text-sm font-medium text-gray-600">
          {title}
        </div>
      </div>
    </div>
  );

  const QuickActionCard = ({ title, description, icon, color, href }: {
    title: string;
    description: string;
    icon: string;
    color: string;
    href: string;
  }) => (
    <Link
      to={href}
      className="group block bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 hover:scale-105"
    >
      <div className="flex items-center space-x-4 mb-4">
        <div className={`w-12 h-12 ${color} text-white rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 group-hover:text-mushroom-700 transition-colors">
            {title}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {description}
          </p>
        </div>
        <div className="text-gray-400 group-hover:text-mushroom-500 transition-colors">
          →
        </div>
      </div>
    </Link>
  );

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-mushroom-500 via-forest-500 to-mushroom-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              🍄 Welcome to Admin Dashboard
            </h1>
            <p className="text-mushroom-100 text-lg">
              Manage your Mushroom Homestay with ease and efficiency
            </p>
          </div>
          <div className="hidden md:block text-6xl opacity-20">
            🏨
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers || 0}
          icon="👥"
          trend={{ value: 12, isPositive: true }}
          color="hover:bg-blue-50"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Rooms"
          value={stats?.totalRooms || 0}
          icon="🏨"
          trend={{ value: 5, isPositive: true }}
          color="hover:bg-mushroom-50"
          isLoading={isLoading}
        />
        <StatCard
          title="Active Bookings"
          value={stats?.confirmedBookings || 0}
          icon="📅"
          trend={{ value: 8, isPositive: true }}
          color="hover:bg-green-50"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats?.totalRevenue || 0)}
          icon="💰"
          trend={{ value: 15, isPositive: true }}
          color="hover:bg-purple-50"
          isLoading={isLoading}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="mr-2">🚀</span>
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <QuickActionCard
                title="Add New Room"
                description="Create a new room listing"
                icon="🏠"
                color="bg-gradient-to-r from-mushroom-500 to-mushroom-600"
                href="/admin/rooms/new"
              />
              <QuickActionCard
                title="Manage Bookings"
                description="View and update booking status"
                icon="📋"
                color="bg-gradient-to-r from-forest-500 to-forest-600"
                href="/admin/bookings"
              />
              <QuickActionCard
                title="User Management"
                description="Manage user accounts"
                icon="👤"
                color="bg-gradient-to-r from-blue-500 to-blue-600"
                href="/admin/users"
              />
              <QuickActionCard
                title="Reviews & Ratings"
                description="Moderate user reviews"
                icon="⭐"
                color="bg-gradient-to-r from-yellow-500 to-yellow-600"
                href="/admin/reviews"
              />
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="mr-2">📊</span>
              Recent Activity
            </h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-xl border border-green-200">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white">
                  ✓
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-green-800">New booking confirmed</p>
                  <p className="text-sm text-green-600">Room 101 - John Doe</p>
                </div>
                <span className="text-xs text-green-600">2 min ago</span>
              </div>
              
              <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white">
                  👤
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-blue-800">New user registered</p>
                  <p className="text-sm text-blue-600">jane.smith@email.com</p>
                </div>
                <span className="text-xs text-blue-600">5 min ago</span>
              </div>
              
              <div className="flex items-center space-x-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center text-white">
                  ⭐
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-yellow-800">New review received</p>
                  <p className="text-sm text-yellow-600">5 stars - "Amazing stay!"</p>
                </div>
                <span className="text-xs text-yellow-600">10 min ago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* System Status */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">🔧</span>
              System Status
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-800">API Server</span>
                </div>
                <span className="text-xs text-green-600 font-semibold">Online</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-800">Database</span>
                </div>
                <span className="text-xs text-green-600 font-semibold">Connected</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-800">WebSocket</span>
                </div>
                <span className="text-xs text-green-600 font-semibold">Active</span>
              </div>
            </div>
          </div>

          {/* Pending Tasks */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">⏳</span>
              Pending Tasks
            </h3>
            <div className="space-y-3">
              <Link
                to="/admin/bookings?status=PENDING"
                className="block p-3 bg-yellow-50 hover:bg-yellow-100 rounded-lg border border-yellow-200 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-yellow-800">
                    {stats?.pendingBookings || 0} Pending Bookings
                  </span>
                  <span className="text-yellow-600">→</span>
                </div>
              </Link>
              
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">
                    0 Maintenance Tasks
                  </span>
                  <span className="text-gray-400">✓</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">📈</span>
              This Month
            </h3>
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-mushroom-600 mb-1">
                  {stats?.totalBookings || 0}
                </div>
                <div className="text-sm text-gray-600">Total Bookings</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-forest-600 mb-1">
                  {((stats?.confirmedBookings || 0) / Math.max(stats?.totalBookings || 1, 1) * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Occupancy Rate</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  4.8
                </div>
                <div className="text-sm text-gray-600">Avg Rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;