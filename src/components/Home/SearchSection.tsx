import React, { memo, useMemo, useState } from 'react';
import { RoomSearchParams } from '../../types/api';
import { GUEST_OPTIONS } from './constants';
import DateTimeRangePicker from './DateTimeRangePicker';

interface SearchSectionProps {
  searchParams: RoomSearchParams;
  onSearch: (e: React.FormEvent) => void;
  onParamChange: (key: keyof RoomSearchParams, value: string | number) => void;
}

const SearchSection: React.FC<SearchSectionProps> = ({ 
  searchParams, 
  onSearch, 
  onParamChange 
}) => {
  // Tính toán minDate một lần và cache
  const minDate = useMemo(() => new Date(), []);

  // State cho việc chọn ngày giờ
  const [selectedDate, setSelectedDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [bookingMode, setBookingMode] = useState<'hourly' | 'multiday'>('hourly');

  // Xử lý thay đổi ngày giờ - remove unused function
  // const handleDateTimeChange = (date: string, start: string, end: string) => {
  //   setSelectedDate(date);
  //   setStartTime(start);
  //   setEndTime(end);
  //   
  //   // Cập nhật searchParams với format datetime
  //   if (date && start && end) {
  //     const checkInDateTime = `${date}T${start}:00`;
  //     const checkOutDateTime = `${date}T${end}:00`;
  //     
  //     onParamChange('checkIn', checkInDateTime);
  //     onParamChange('checkOut', checkOutDateTime);
  //   }
  // };

  // Effect để sync với searchParams từ props
  React.useEffect(() => {
    if (bookingMode === 'hourly' && selectedDate && startTime && endTime) {
      const checkInDateTime = `${selectedDate}T${startTime}:00`;
      const checkOutDateTime = `${selectedDate}T${endTime}:00`;
      
      onParamChange('checkIn', checkInDateTime);
      onParamChange('checkOut', checkOutDateTime);
    } else if (bookingMode === 'multiday' && selectedDate && endDate && startTime && endTime) {
      const checkInDateTime = `${selectedDate}T${startTime}:00`;
      const checkOutDateTime = `${endDate}T${endTime}:00`;
      
      onParamChange('checkIn', checkInDateTime);
      onParamChange('checkOut', checkOutDateTime);
    }
  }, [selectedDate, endDate, startTime, endTime, bookingMode, onParamChange]);

  return (
    <div className="max-w-5xl mx-auto bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border-2 border-mushroom-200/50 relative z-20">
      <form onSubmit={onSearch} className="space-y-6">
        {/* Title */}
        <div className="text-center mb-4">
          <h2 className="text-2xl font-display font-bold text-mushroom-700 mb-2">
            Find Your Perfect Stay
          </h2>
          <p className="text-sm text-gray-600">
            Select your dates and number of guests to explore available rooms
          </p>
        </div>

        {/* Search Fields */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Date Range Picker - Takes more space */}
          <div className="md:col-span-6">
            <label 
              htmlFor="dateRange" 
              className="block text-sm font-semibold text-mushroom-700 mb-2 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Check-in & Check-out (Min 3 hours)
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
              minDate={minDate}
              minDurationHours={3}
            />
          </div>
          
          {/* Guests Selector */}
          <div className="md:col-span-3">
            <label 
              htmlFor="guests" 
              className="block text-sm font-semibold text-mushroom-700 mb-2 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Guests
            </label>
            <div className="relative">
              <select
                id="guests"
                name="guests"
                value={searchParams.guests}
                onChange={(e) => onParamChange('guests', parseInt(e.target.value))}
                className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent appearance-none bg-white cursor-pointer hover:border-mushroom-400 transition-colors"
                aria-label="Number of guests"
              >
                {GUEST_OPTIONS.map(num => (
                  <option key={num} value={num}>
                    {num} Guest{num > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
          
          {/* Search Button */}
          <div className="md:col-span-3">
            <button
              type="submit"
              className="w-full px-6 py-3 bg-gradient-to-r from-mushroom-500 to-mushroom-600 hover:from-mushroom-600 hover:to-mushroom-700 text-white font-bold rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group"
              aria-label="Search for available rooms"
            >
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search Rooms
            </button>
          </div>
        </div>

        {/* Quick Info */}
        <div className="flex items-center justify-center gap-6 text-xs text-gray-500 pt-2">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Hourly & Multi-day booking</span>
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Flexible timing</span>
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Instant confirmation</span>
          </div>
        </div>
      </form>
    </div>
  );
};

// Memoize để tránh re-render khi parent re-render
export default memo(SearchSection);
