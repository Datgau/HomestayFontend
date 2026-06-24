import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRoom } from '../hooks/useRooms';
import { useCreateBooking } from '../hooks/useBookings';
import { authStore } from '../stores/authStore';
import { usePerformanceMonitor } from '../utils/performance';
import MushroomClicker from '../components/Games/MushroomClicker';
import DateTimeRangePicker from '../components/Home/DateTimeRangePicker';

const RoomDetailPage: React.FC = () => {
  usePerformanceMonitor('RoomDetailPage');
  
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = authStore();
  const roomId = parseInt(id || '0');
  
  const { data: room, isLoading, error } = useRoom(roomId);
  const { mutate: createBooking, isPending: isBooking } = useCreateBooking();
  
  const [bookingData, setBookingData] = useState({
    checkInTime: '',
    checkOutTime: '',
    checkInDate: '', // Keep for backward compatibility
    checkOutDate: '', // Keep for backward compatibility
    numGuests: 2,
    specialRequests: '',
  });
  const [showBookingForm, setShowBookingForm] = useState(false);
  
  // State for DateTimeRangePicker
  const [selectedDate, setSelectedDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [bookingMode, setBookingMode] = useState<'hourly' | 'multiday'>('hourly');

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/rooms/${roomId}` } } });
      return;
    }

    // Prepare booking data with time information
    const bookingPayload = {
      roomId,
      checkInTime: bookingMode === 'hourly' 
        ? `${selectedDate}T${startTime}:00` 
        : `${selectedDate}T${startTime}:00`,
      checkOutTime: bookingMode === 'hourly' 
        ? `${selectedDate}T${endTime}:00` 
        : `${endDate}T${endTime}:00`,
      checkInDate: selectedDate, // For backward compatibility
      checkOutDate: bookingMode === 'hourly' ? selectedDate : endDate, // For backward compatibility
      numGuests: bookingData.numGuests,
      specialRequests: bookingData.specialRequests,
    };

    createBooking(bookingPayload, {
      onSuccess: () => {
        setShowBookingForm(false);
        navigate('/bookings');
      },
    });
  };

  const calculateHours = () => {
    if (!selectedDate || !startTime || !endTime) return 0;
    
    if (bookingMode === 'hourly') {
      const startDateTime = new Date(`${selectedDate}T${startTime}:00`);
      const endDateTime = new Date(`${selectedDate}T${endTime}:00`);
      const diffTime = Math.abs(endDateTime.getTime() - startDateTime.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60)); // Convert milliseconds to hours
    } else {
      // Multi-day booking
      if (!endDate) return 0;
      const startDateTime = new Date(`${selectedDate}T${startTime}:00`);
      const endDateTime = new Date(`${endDate}T${endTime}:00`);
      const diffTime = Math.abs(endDateTime.getTime() - startDateTime.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60)); // Convert milliseconds to hours
    }
  };

  const totalPrice = room ? (calculateHours() * (room.pricePerHour || room.pricePerNight / 24)) : 0;
  const today = new Date().toISOString().split('T')[0];

  if (isLoading) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="animate-pulse">
            <div className="h-64 bg-gray-300 rounded-2xl mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="h-8 bg-gray-300 rounded mb-4"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-2/3"></div>
              </div>
              <div className="h-64 bg-gray-300 rounded-2xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🍄❓</div>
          <h1 className="font-display text-3xl text-mushroom-700 mb-4">
            Room Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            The room you're looking for doesn't exist or is no longer available.
          </p>
          <button
            onClick={() => navigate('/rooms')}
            className="px-6 py-3 bg-mushroom-500 hover:bg-mushroom-600 text-white font-semibold rounded-lg transition-colors"
          >
            Browse Other Rooms
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <div className="flex items-center space-x-2 text-sm">
            <button
              onClick={() => navigate('/')}
              className="text-mushroom-600 hover:text-mushroom-700 transition-colors"
            >
              🏠 Home
            </button>
            <span className="text-gray-400">/</span>
            <button
              onClick={() => navigate('/rooms')}
              className="text-mushroom-600 hover:text-mushroom-700 transition-colors"
            >
              Rooms
            </button>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">{room.name}</span>
          </div>
        </nav>

        {/* Room Images */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <img
                src={room.thumbnailUrl || '/api/placeholder/800/400'}
                alt={room.name}
                className="w-full h-64 md:h-80 object-cover rounded-2xl shadow-lg"
              />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              {room.imageUrls?.slice(0, 2).map((url, index) => (
                <img
                  key={index}
                  src={url || '/api/placeholder/400/200'}
                  alt={`${room.name} ${index + 1}`}
                  className="w-full h-32 md:h-40 lg:h-36 object-cover rounded-xl shadow-md"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Room Details */}
          <div className="lg:col-span-2">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="font-display text-3xl text-mushroom-700 mb-2">
                    {room.name}
                  </h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>Room #{room.roomNumber}</span>
                    <span>•</span>
                    <span>{room.roomType}</span>
                    <span>•</span>
                    <span>👥 {room.capacity} guests</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-mushroom-600">
                    ${room.pricePerNight}
                    <span className="text-sm font-normal text-gray-500">/night</span>
                  </div>
                  <div className="text-lg font-semibold text-mushroom-500">
                    ${room.pricePerHour?.toFixed(2) || (room.pricePerNight / 24).toFixed(2)}
                    <span className="text-sm font-normal text-gray-500">/hour</span>
                  </div>
                  <div className="flex items-center justify-end mt-1">
                    <span className="text-yellow-500">⭐</span>
                    <span className="text-sm font-semibold ml-1">
                      {room.averageRating?.toFixed(1) || 'N/A'}
                    </span>
                    <span className="text-sm text-gray-500 ml-1">
                      ({room.totalReviews || 0} reviews)
                    </span>
                  </div>
                </div>
              </div>

              <div className="prose max-w-none">
                <p className="text-gray-700 leading-relaxed">
                  {room.description}
                </p>
              </div>

              {room.amenities && (
                <div className="mt-6">
                  <h3 className="font-display text-lg text-mushroom-700 mb-3">
                    🌟 Amenities
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {room.amenities.split(',').map((amenity, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <span className="text-forest-600">✓</span>
                        <span className="text-sm text-gray-700">{amenity.trim()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mini Game */}
            <MushroomClicker compact={false} />
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-1">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200 sticky top-8">
              <h2 className="font-display text-xl text-mushroom-700 mb-4">
                📅 Book This Room ({bookingMode === 'hourly' ? 'Min 3h' : 'Multi-day'})
              </h2>

              {!showBookingForm ? (
                <button
                  onClick={() => setShowBookingForm(true)}
                  className="w-full px-6 py-3 bg-mushroom-500 hover:bg-mushroom-600 text-white font-semibold rounded-lg transition-colors shadow-lg hover:shadow-xl"
                >
                  Check Availability
                </button>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                      📅 Select Date & Time ({bookingMode === 'hourly' ? 'Minimum 3 hours' : 'Multi-day booking'})
                    </label>
                    <DateTimeRangePicker
                      date={selectedDate}
                      startTime={startTime}
                      endTime={endTime}
                      endDate={endDate}
                      onDateChange={setSelectedDate}
                      onStartTimeChange={setStartTime}
                      onEndTimeChange={setEndTime}
                      onEndDateChange={setEndDate}
                      bookingMode={bookingMode}
                      onModeChange={setBookingMode}
                      minDate={new Date()}
                      minDurationHours={3}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                      Number of Guests
                    </label>
                    <select
                      value={bookingData.numGuests}
                      onChange={(e) => setBookingData(prev => ({ ...prev, numGuests: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
                    >
                      {Array.from({ length: room.capacity }, (_, i) => i + 1).map(num => (
                        <option key={num} value={num}>
                          {num} Guest{num > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      value={bookingData.specialRequests}
                      onChange={(e) => setBookingData(prev => ({ ...prev, specialRequests: e.target.value }))}
                      className="w-full px-3 py-2 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
                      rows={3}
                      placeholder="Any special requests or preferences..."
                    />
                  </div>

                  {calculateHours() > 0 && selectedDate && startTime && endTime && (bookingMode === 'hourly' || endDate) && (
                    <div className="bg-forest-50 rounded-lg p-4 border border-forest-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">
                          ${(room.pricePerHour || room.pricePerNight / 24).toFixed(2)}/hour × {calculateHours()} hours
                        </span>
                        <span className="font-semibold">${totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">
                          {bookingMode === 'hourly' 
                            ? `📅 ${selectedDate} từ ${startTime} đến ${endTime}`
                            : `📅 ${selectedDate} ${startTime} đến ${endDate} ${endTime}`
                          }
                        </span>
                      </div>
                      <div className="flex justify-between items-center font-bold text-lg">
                        <span>Total</span>
                        <span className="text-mushroom-600">${totalPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <button
                      type="submit"
                      disabled={isBooking || !selectedDate || !startTime || !endTime || (bookingMode === 'multiday' && !endDate)}
                      className="w-full px-6 py-3 bg-mushroom-500 hover:bg-mushroom-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-lg hover:shadow-xl"
                    >
                      {isBooking ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Booking...</span>
                        </div>
                      ) : (
                        'Book Now'
                      )}
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setShowBookingForm(false)}
                      className="w-full px-6 py-2 border border-mushroom-300 text-mushroom-600 hover:bg-mushroom-50 font-semibold rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {!isAuthenticated && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <span className="font-semibold">Note:</span> You need to login to make a booking.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetailPage;