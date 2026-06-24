import React, { useState, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useRoomSearchByTime, useRooms } from '../hooks/useRooms';
import { RoomSearchParams, RoomType } from '../types/api';
import { usePerformanceMonitor, useDebounce } from '../utils/performance';
import DateTimeRangePicker from '../components/Home/DateTimeRangePicker';
import MushroomClicker from '../components/Games/MushroomClicker';

const RoomsPage: React.FC = () => {
  usePerformanceMonitor('RoomsPage');
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<RoomSearchParams>({
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    guests: parseInt(searchParams.get('guests') || '2'),
    roomType: (searchParams.get('roomType') as RoomType) || undefined,
    minPrice: searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : undefined,
    page: 0,
    size: 12,
    sortBy: 'averageRating',
    sortDir: 'desc',
  });

  // State for DateTimeRangePicker
  const [selectedDate, setSelectedDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  // Use time-based search if time is selected, otherwise show all rooms
  const hasTimeCriteria = selectedDate && startTime && endTime;
  const hasSearchCriteria = filters.checkIn && filters.checkOut && filters.guests;
  
  // Update filters when date/time changes
  React.useEffect(() => {
    if (hasTimeCriteria) {
      const checkInDateTime = `${selectedDate}T${startTime}:00`;
      const checkOutDateTime = `${selectedDate}T${endTime}:00`;
      
      setFilters(prev => ({
        ...prev,
        checkIn: checkInDateTime,
        checkOut: checkOutDateTime,
      }));
    }
  }, [selectedDate, startTime, endTime, hasTimeCriteria]);
  
  const { data: timeSearchResults, isLoading: timeSearchLoading } = useRoomSearchByTime(
    hasTimeCriteria ? filters : { ...filters, checkIn: '', checkOut: '' }
  );
  const { data: allRooms, isLoading: roomsLoading } = useRooms(
    !hasTimeCriteria ? filters : { ...filters, checkIn: '', checkOut: '' }
  );
  
  const data = hasTimeCriteria ? timeSearchResults : allRooms;
  const isLoading = hasTimeCriteria ? timeSearchLoading : roomsLoading;

  // Debounced filter update
  const debouncedUpdateFilters = useDebounce((newFilters: Partial<RoomSearchParams>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 0 }));
  }, 300);

  const updateFilter = useCallback((key: keyof RoomSearchParams, value: any) => {
    debouncedUpdateFilters({ [key]: value });
  }, [debouncedUpdateFilters]);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    // Update URL params
    const params = new URLSearchParams();
    if (filters.checkIn) params.set('checkIn', filters.checkIn);
    if (filters.checkOut) params.set('checkOut', filters.checkOut);
    if (filters.guests) params.set('guests', filters.guests.toString());
    if (filters.roomType) params.set('roomType', filters.roomType);
    if (filters.minPrice) params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice.toString());
    
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const clearFilters = useCallback(() => {
    setFilters({
      checkIn: '',
      checkOut: '',
      guests: 2,
      roomType: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      page: 0,
      size: 12,
      sortBy: 'averageRating',
      sortDir: 'desc',
    });
    setSelectedDate('');
    setStartTime('');
    setEndTime('');
    setSearchParams({});
  }, [setSearchParams]);

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  // Room type options
  const roomTypes: { value: RoomType; label: string; icon: string }[] = [
    { value: 'SINGLE', label: 'Single Room', icon: '🛏️' },
    { value: 'DOUBLE', label: 'Double Room', icon: '🛏️🛏️' },
    { value: 'TWIN', label: 'Twin Room', icon: '👥' },
    { value: 'SUITE', label: 'Suite', icon: '🏨' },
    { value: 'FAMILY', label: 'Family Room', icon: '👨‍👩‍👧‍👦' },
    { value: 'DORMITORY', label: 'Dormitory', icon: '🏠' },
  ];

  // Sort options
  const sortOptions = [
    { value: 'averageRating-desc', label: 'Highest Rated' },
    { value: 'pricePerNight-asc', label: 'Price: Low to High' },
    { value: 'pricePerNight-desc', label: 'Price: High to Low' },
    { value: 'createdAt-desc', label: 'Newest First' },
    { value: 'name-asc', label: 'Name: A to Z' },
  ];

  const handleSortChange = useCallback((sortValue: string) => {
    const [sortBy, sortDir] = sortValue.split('-');
    updateFilter('sortBy', sortBy);
    updateFilter('sortDir', sortDir);
  }, [updateFilter]);

  const currentSortValue = `${filters.sortBy}-${filters.sortDir}`;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl text-mushroom-700 mb-4">
            🏨 Our Magical Rooms
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover your perfect sanctuary in our enchanted forest homestay. 
            Each room is uniquely designed with comfort and whimsy in mind.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search Form */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200">
              <h2 className="font-display text-xl text-mushroom-700 mb-4">
                🔍 Search & Filter
              </h2>
              
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                    📅 Select Date & Time (Min 3 hours)
                  </label>
                  <DateTimeRangePicker
                    date={selectedDate}
                    startTime={startTime}
                    endTime={endTime}
                    onDateChange={setSelectedDate}
                    onStartTimeChange={setStartTime}
                    onEndTimeChange={setEndTime}
                    minDate={new Date()}
                    minDurationHours={3}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                    Guests
                  </label>
                  <select
                    value={filters.guests}
                    onChange={(e) => updateFilter('guests', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent text-sm"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                      <option key={num} value={num}>
                        {num} Guest{num > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                    Room Type
                  </label>
                  <select
                    value={filters.roomType || ''}
                    onChange={(e) => updateFilter('roomType', e.target.value || undefined)}
                    className="w-full px-3 py-2 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent text-sm"
                  >
                    <option value="">All Types</option>
                    {roomTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.icon} {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                    Price Range (per night)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice || ''}
                      onChange={(e) => updateFilter('minPrice', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="px-3 py-2 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice || ''}
                      onChange={(e) => updateFilter('maxPrice', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="px-3 py-2 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="submit"
                    className="w-full px-4 py-2 bg-mushroom-500 hover:bg-mushroom-600 text-white font-semibold rounded-lg transition-colors text-sm"
                  >
                    Search Rooms
                  </button>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="w-full px-4 py-2 border border-mushroom-300 text-mushroom-600 hover:bg-mushroom-50 font-semibold rounded-lg transition-colors text-sm"
                  >
                    Clear Filters
                  </button>
                </div>
              </form>
            </div>

            {/* Mini Game */}
            <MushroomClicker compact={true} />
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            {/* Sort and Results Count */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
              <div>
                {data && (
                  <p className="text-gray-600">
                    Showing {data.content.length} of {data.totalElements} rooms
                    {(hasTimeCriteria || hasSearchCriteria) && (
                      <span className="text-forest-600 font-semibold ml-1">
                        {hasTimeCriteria ? '(available for your time slot)' : '(available for your dates)'}
                      </span>
                    )}
                  </p>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <label className="text-sm font-semibold text-mushroom-700">Sort by:</label>
                <select
                  value={currentSortValue}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="px-3 py-2 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent text-sm"
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, index) => (
                  <div key={index} className="bg-white/80 rounded-2xl shadow-lg border border-mushroom-200 overflow-hidden animate-pulse">
                    <div className="h-48 bg-gray-300"></div>
                    <div className="p-6">
                      <div className="h-4 bg-gray-300 rounded mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-2/3 mb-4"></div>
                      <div className="h-6 bg-gray-300 rounded w-1/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Rooms Grid */}
            {!isLoading && data && (
              <>
                {data.content.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {data.content.map((room) => (
                      <Link
                        key={room.id}
                        to={`/rooms/${room.id}`}
                        className="group bg-white/80 rounded-2xl shadow-lg border border-mushroom-200 overflow-hidden hover:shadow-xl transition-all transform hover:scale-105"
                      >
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={room.thumbnailUrl || '/api/placeholder/400/300'}
                            alt={room.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            loading="lazy"
                          />
                          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-semibold text-mushroom-700">
                            ⭐ {room.averageRating?.toFixed(1) || 'N/A'}
                          </div>
                          <div className="absolute top-4 left-4 bg-forest-500 text-white rounded-full px-3 py-1 text-xs font-semibold">
                            {roomTypes.find(t => t.value === room.roomType)?.icon} {room.roomType}
                          </div>
                        </div>
                        
                        <div className="p-6">
                          <h3 className="font-display text-xl text-mushroom-700 mb-2 group-hover:text-mushroom-600 transition-colors">
                            {room.name}
                          </h3>
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                            {room.description}
                          </p>
                          
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex flex-col">
                              <div className="text-2xl font-bold text-mushroom-600">
                                ${room.pricePerNight}
                                <span className="text-sm font-normal text-gray-500">/night</span>
                              </div>
                              {room.pricePerHour && (
                                <div className="text-lg font-semibold text-mushroom-500">
                                  ${room.pricePerHour.toFixed(2)}
                                  <span className="text-sm font-normal text-gray-500">/hour</span>
                                </div>
                              )}
                            </div>
                            <div className="text-sm text-gray-500 text-right">
                              👥 {room.capacity} guests
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>Room #{room.roomNumber}</span>
                            <span>{room.totalReviews} reviews</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="font-display text-2xl text-mushroom-700 mb-2">
                      No rooms found
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {hasTimeCriteria || hasSearchCriteria 
                        ? "No rooms are available for your selected time slot and criteria. Try adjusting your search."
                        : "No rooms are currently available. Please check back later."
                      }
                    </p>
                    <button
                      onClick={clearFilters}
                      className="px-6 py-3 bg-mushroom-500 hover:bg-mushroom-600 text-white font-semibold rounded-lg transition-colors"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}

                {/* Pagination */}
                {data.totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateFilter('page', Math.max(0, (filters.page || 0) - 1))}
                        disabled={filters.page === 0}
                        className="px-4 py-2 border border-mushroom-300 text-mushroom-600 rounded-lg hover:bg-mushroom-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>
                      
                      <span className="px-4 py-2 text-gray-600">
                        Page {(filters.page || 0) + 1} of {data.totalPages}
                      </span>
                      
                      <button
                        onClick={() => updateFilter('page', Math.min(data.totalPages - 1, (filters.page || 0) + 1))}
                        disabled={filters.page === data.totalPages - 1}
                        className="px-4 py-2 border border-mushroom-300 text-mushroom-600 rounded-lg hover:bg-mushroom-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomsPage;