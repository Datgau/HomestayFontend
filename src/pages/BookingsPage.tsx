import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBookings, useCancelBooking } from '../hooks/useBookings';
import { BookingStatus } from '../types/api';
import { usePerformanceMonitor } from '../utils/performance';
import QuizGame from '../components/Games/QuizGame';

const BookingsPage: React.FC = () => {
  usePerformanceMonitor('BookingsPage');
  
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'ALL'>('ALL');
  const [currentPage, setCurrentPage] = useState(0);
  
  const { data: bookingsData, isLoading } = useBookings({
    page: currentPage,
    size: 10,
    status: statusFilter === 'ALL' ? undefined : statusFilter,
  });
  
  const { mutate: cancelBooking, isPending: isCancelling } = useCancelBooking();

  const handleCancelBooking = (bookingId: number) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      cancelBooking(bookingId);
    }
  };

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'CHECKED_IN':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CHECKED_OUT':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: BookingStatus) => {
    switch (status) {
      case 'PENDING':
        return '⏳';
      case 'CONFIRMED':
        return '✅';
      case 'CHECKED_IN':
        return '🏠';
      case 'CHECKED_OUT':
        return '👋';
      case 'CANCELLED':
        return '❌';
      default:
        return '📅';
    }
  };

  const canCancelBooking = (status: BookingStatus) => {
    return status === 'PENDING' || status === 'CONFIRMED';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const statusOptions: { value: BookingStatus | 'ALL'; label: string; icon: string }[] = [
    { value: 'ALL', label: 'All Bookings', icon: '📅' },
    { value: 'PENDING', label: 'Pending', icon: '⏳' },
    { value: 'CONFIRMED', label: 'Confirmed', icon: '✅' },
    { value: 'CHECKED_IN', label: 'Checked In', icon: '🏠' },
    { value: 'CHECKED_OUT', label: 'Checked Out', icon: '👋' },
    { value: 'CANCELLED', label: 'Cancelled', icon: '❌' },
  ];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl text-mushroom-700 mb-4">
            📅 My Bookings
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Manage your homestay reservations and track your magical adventures
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Status Filter */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200">
              <h2 className="font-display text-xl text-mushroom-700 mb-4">
                🔍 Filter by Status
              </h2>
              <div className="space-y-2">
                {statusOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setStatusFilter(option.value);
                      setCurrentPage(0);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                      statusFilter === option.value
                        ? 'bg-mushroom-100 text-mushroom-700 border border-mushroom-300'
                        : 'text-gray-600 hover:bg-mushroom-50 hover:text-mushroom-600'
                    }`}
                  >
                    <span className="mr-2">{option.icon}</span>
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mini Game */}
            <QuizGame compact={true} />
          </div>

          {/* Bookings List */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, index) => (
                  <div key={index} className="bg-white/80 rounded-2xl p-6 shadow-lg border border-mushroom-200 animate-pulse">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="h-6 bg-gray-300 rounded mb-2"></div>
                        <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                      </div>
                      <div className="h-8 w-20 bg-gray-300 rounded"></div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="h-4 bg-gray-300 rounded"></div>
                      <div className="h-4 bg-gray-300 rounded"></div>
                      <div className="h-4 bg-gray-300 rounded"></div>
                      <div className="h-4 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : bookingsData && bookingsData.content.length > 0 ? (
              <>
                <div className="space-y-6">
                  {bookingsData.content.map((booking) => (
                    <div
                      key={booking.id}
                      className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200 hover:shadow-xl transition-shadow"
                    >
                      <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                        <div className="flex-1 mb-4 md:mb-0">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-display text-xl text-mushroom-700">
                              {booking.roomName}
                            </h3>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(booking.status)}`}
                            >
                              {getStatusIcon(booking.status)} {booking.status}
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm">
                            Room #{booking.roomNumber} • Booking #{booking.id}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-2xl font-bold text-mushroom-600 mb-1">
                            ${booking.totalPrice}
                          </div>
                          {booking.pointsEarned > 0 && (
                            <div className="text-sm text-forest-600 font-semibold">
                              🍄 +{booking.pointsEarned} points earned
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <div className="text-sm font-semibold text-gray-700">Check-in</div>
                          <div className="text-mushroom-600">{formatDate(booking.checkInDate)}</div>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-700">Check-out</div>
                          <div className="text-mushroom-600">{formatDate(booking.checkOutDate)}</div>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-700">Guests</div>
                          <div className="text-gray-600">👥 {booking.numGuests}</div>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-700">Booked</div>
                          <div className="text-gray-600">{formatDate(booking.createdAt)}</div>
                        </div>
                      </div>

                      {booking.specialRequests && (
                        <div className="mb-4 p-3 bg-forest-50 rounded-lg border border-forest-200">
                          <div className="text-sm font-semibold text-forest-700 mb-1">
                            Special Requests:
                          </div>
                          <div className="text-sm text-forest-600">
                            {booking.specialRequests}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                        <div className="flex items-center space-x-4">
                          <Link
                            to={`/rooms/${booking.roomId}`}
                            className="text-mushroom-600 hover:text-mushroom-700 font-semibold transition-colors"
                          >
                            View Room Details
                          </Link>
                          {booking.status === 'CHECKED_OUT' && (
                            <Link
                              to={`/reviews/new?bookingId=${booking.id}`}
                              className="text-forest-600 hover:text-forest-700 font-semibold transition-colors"
                            >
                              ⭐ Write Review
                            </Link>
                          )}
                        </div>
                        
                        {canCancelBooking(booking.status) && (
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            disabled={isCancelling}
                            className="px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {bookingsData.totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                        disabled={currentPage === 0}
                        className="px-4 py-2 border border-mushroom-300 text-mushroom-600 rounded-lg hover:bg-mushroom-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>
                      
                      <span className="px-4 py-2 text-gray-600">
                        Page {currentPage + 1} of {bookingsData.totalPages}
                      </span>
                      
                      <button
                        onClick={() => setCurrentPage(Math.min(bookingsData.totalPages - 1, currentPage + 1))}
                        disabled={currentPage === bookingsData.totalPages - 1}
                        className="px-4 py-2 border border-mushroom-300 text-mushroom-600 rounded-lg hover:bg-mushroom-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="font-display text-2xl text-mushroom-700 mb-2">
                  No Bookings Found
                </h3>
                <p className="text-gray-600 mb-6">
                  {statusFilter === 'ALL' 
                    ? "You haven't made any bookings yet. Start exploring our magical rooms!"
                    : `No bookings found with status: ${statusFilter}`
                  }
                </p>
                <div className="space-x-4">
                  <Link
                    to="/rooms"
                    className="inline-flex items-center px-6 py-3 bg-mushroom-500 hover:bg-mushroom-600 text-white font-semibold rounded-lg transition-colors"
                  >
                    Browse Rooms
                  </Link>
                  {statusFilter !== 'ALL' && (
                    <button
                      onClick={() => setStatusFilter('ALL')}
                      className="inline-flex items-center px-6 py-3 border border-mushroom-300 text-mushroom-600 hover:bg-mushroom-50 font-semibold rounded-lg transition-colors"
                    >
                      Show All Bookings
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingsPage;