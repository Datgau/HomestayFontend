import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  isBefore,
  parseISO,
  startOfDay,
  differenceInMinutes,
} from 'date-fns';

interface DateRangePickerProps {
  date: string;
  startTime: string;
  endTime: string;
  endDate?: string; // For multi-day bookings
  onDateChange: (date: string) => void;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  onEndDateChange?: (date: string) => void; // For multi-day bookings
  minDate?: Date;
  minDurationHours?: number;
  bookingMode?: 'hourly' | 'multiday'; // New prop for mode selection
  onModeChange?: (mode: 'hourly' | 'multiday') => void;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  date,
  startTime,
  endTime,
  endDate = '',
  onDateChange,
  onStartTimeChange,
  onEndTimeChange,
  onEndDateChange,
  minDate = new Date(),
  minDurationHours = 3,
  bookingMode = 'hourly',
  onModeChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingEndDate, setSelectingEndDate] = useState(false);

  const selectedDateObj = useMemo(() => {
    return date ? parseISO(date) : null;
  }, [date]);

  const selectedEndDateObj = useMemo(() => {
    return endDate ? parseISO(endDate) : null;
  }, [endDate]);

  const minDurationMinutes = minDurationHours * 60;

  // Close modal on Escape key and manage body scroll
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen]);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    const days: Date[] = [];

    let day = start;

    while (day <= end) {
      days.push(day);
      day = addDays(day, 1);
    }

    return days;
  }, [currentMonth]);

  const timeSlots = useMemo(() => {
    const slots: string[] = [];

    for (let hour = 0; hour < 24; hour++) {
      for (const minute of [0, 30]) {
        slots.push(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
      }
    }

    return slots;
  }, []);

  const getDateTime = (dateString: string, timeString: string) => {
    return new Date(`${dateString}T${timeString}:00`);
  };

  const isDateDisabled = (day: Date) => {
    return isBefore(startOfDay(day), startOfDay(minDate));
  };

  const isStartTimeDisabled = (time: string) => {
    if (!date) return true;

    const selectedDateTime = getDateTime(date, time);
    return isBefore(selectedDateTime, minDate);
  };

  const isEndTimeDisabled = (time: string) => {
    if (!date || !startTime) return true;

    if (bookingMode === 'hourly') {
      // For hourly booking, must be same day
      const startDateTime = getDateTime(date, startTime);
      const endDateTime = getDateTime(date, time);
      const duration = differenceInMinutes(endDateTime, startDateTime);
      return duration < minDurationMinutes;
    } else {
      // For multi-day booking, any time is valid on end date
      return false;
    }
  };

  const handleDateClick = (day: Date) => {
    if (isDateDisabled(day)) return;

    const dateString = format(day, 'yyyy-MM-dd');

    if (bookingMode === 'multiday' && selectingEndDate) {
      // Selecting end date for multi-day booking
      if (onEndDateChange) {
        onEndDateChange(dateString);
      }
      setSelectingEndDate(false);
    } else {
      // Selecting start date
      onDateChange(dateString);
      if (bookingMode === 'multiday') {
        // Reset end date when start date changes
        if (onEndDateChange) {
          onEndDateChange('');
        }
      } else {
        // Reset times for hourly booking
        onStartTimeChange('');
        onEndTimeChange('');
      }
    }
  };

  const handleStartTimeChange = (time: string) => {
    onStartTimeChange(time);

    if (bookingMode === 'hourly' && date && endTime) {
      const startDateTime = getDateTime(date, time);
      const endDateTime = getDateTime(date, endTime);
      const duration = differenceInMinutes(endDateTime, startDateTime);

      if (duration < minDurationMinutes) {
        onEndTimeChange('');
      }
    }
  };

  const handleQuickSelect = (daysFromToday: number, start: string, end: string, mode?: 'hourly' | 'multiday') => {
    const selectedDate = addDays(new Date(), daysFromToday);
    const dateString = format(selectedDate, 'yyyy-MM-dd');

    onDateChange(dateString);
    onStartTimeChange(start);
    onEndTimeChange(end);

    if (mode === 'multiday') {
      // For multi-day quick select, set end date to next day
      const endSelectedDate = addDays(selectedDate, 1);
      const endDateString = format(endSelectedDate, 'yyyy-MM-dd');
      if (onEndDateChange) {
        onEndDateChange(endDateString);
      }
    }

    setIsOpen(false);
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return 'Chọn ngày';
    return format(parseISO(dateStr), 'MMM dd, yyyy');
  };

  const hasValidSlot = bookingMode === 'hourly' 
    ? date && startTime && endTime
    : date && endDate && startTime && endTime;

  const getDisplayText = () => {
    if (bookingMode === 'hourly') {
      if (!date) return 'Chọn ngày và khung giờ';
      if (!startTime || !endTime) return `${formatDisplayDate(date)} - Chọn khung giờ`;
      return `${formatDisplayDate(date)} từ ${startTime} đến ${endTime}`;
    } else {
      if (!date) return 'Chọn ngày nhận phòng';
      if (!endDate) return `${formatDisplayDate(date)} - Chọn ngày trả phòng`;
      if (!startTime || !endTime) return `${formatDisplayDate(date)} đến ${formatDisplayDate(endDate)} - Chọn giờ`;
      return `${formatDisplayDate(date)} ${startTime} đến ${formatDisplayDate(endDate)} ${endTime}`;
    }
  };

  const handleConfirm = () => {
    if (hasValidSlot) {
      setIsOpen(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Input Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full px-4 py-3 border border-mushroom-300 rounded-lg bg-white hover:border-mushroom-400 focus:outline-none focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors text-left flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <svg
            className="w-5 h-5 text-mushroom-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>

          <span className="text-gray-700">
            {getDisplayText()}
          </span>
        </div>

        <svg
          className="w-5 h-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Modal */}
      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4"
            onClick={handleBackdropClick}
          >
            <div className="bg-white rounded-2xl shadow-2xl border border-mushroom-200 w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-slideUp">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-display font-bold text-mushroom-700">
                    📅 Chọn ngày và khung giờ
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                {/* Mode Selector */}
                {onModeChange && (
                  <div className="mt-4">
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onModeChange('hourly')}
                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                          bookingMode === 'hourly'
                            ? 'bg-mushroom-500 text-white shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                      >
                        🕐 Đặt theo giờ (3h+)
                      </button>
                      <button
                        type="button"
                        onClick={() => onModeChange('multiday')}
                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                          bookingMode === 'multiday'
                            ? 'bg-mushroom-500 text-white shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                      >
                        📅 Đặt nhiều ngày
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {/* Modal Content */}
              <div className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Calendar Section */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-6">
                      <button
                        type="button"
                        onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                        className="p-2 hover:bg-mushroom-50 rounded-lg transition-colors"
                        aria-label="Previous month"
                      >
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>

                      <h3 className="text-lg font-semibold text-mushroom-800">
                        {format(currentMonth, 'MMMM yyyy')}
                      </h3>

                      <button
                        type="button"
                        onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                        className="p-2 hover:bg-mushroom-50 rounded-lg transition-colors"
                        aria-label="Next month"
                      >
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-2 mb-2">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((weekday, index) => (
                        <div key={index} className="text-center text-sm font-medium text-gray-500 py-2">
                          {weekday}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                      {calendarDays.map((day, index) => {
                        const isCurrentMonth = isSameMonth(day, currentMonth);
                        const isStartSelected = selectedDateObj && isSameDay(day, selectedDateObj);
                        const isEndSelected = selectedEndDateObj && isSameDay(day, selectedEndDateObj);
                        const isInRange = bookingMode === 'multiday' && selectedDateObj && selectedEndDateObj && 
                          day > selectedDateObj && day < selectedEndDateObj;
                        const isDisabled = isDateDisabled(day);
                        const isToday = isSameDay(day, new Date());

                        return (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleDateClick(day)}
                            disabled={isDisabled}
                            className={`
                              relative py-3 text-center text-sm rounded-lg transition-all
                              ${!isCurrentMonth ? 'text-gray-300' : ''}
                              ${isDisabled ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-mushroom-50 cursor-pointer'}
                              ${isStartSelected ? 'bg-mushroom-500 text-white font-semibold hover:bg-mushroom-600' : ''}
                              ${isEndSelected ? 'bg-mushroom-500 text-white font-semibold hover:bg-mushroom-600' : ''}
                              ${isInRange ? 'bg-mushroom-100 text-mushroom-700' : ''}
                              ${isToday && !isStartSelected && !isEndSelected ? 'border-2 border-mushroom-400 font-semibold' : ''}
                            `}
                          >
                            {format(day, 'd')}
                            {bookingMode === 'multiday' && selectingEndDate && !isDisabled && (
                              <div className="absolute inset-0 bg-blue-200 opacity-50 rounded-lg"></div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Selection Section */}
                  <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-gray-200 pt-6 lg:pt-0 lg:pl-6">
                    <h4 className="text-lg font-semibold text-gray-700 mb-4">
                      🕐 Khung giờ
                    </h4>

                    <p className="text-sm text-gray-500 mb-4">
                      {bookingMode === 'hourly' 
                        ? `Tối thiểu ${minDurationHours} giờ trong cùng ngày`
                        : 'Chọn giờ nhận và trả phòng'
                      }
                    </p>

                    {/* Multi-day date selection */}
                    {bookingMode === 'multiday' && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="text-sm text-blue-800 mb-2">
                          <strong>Ngày nhận phòng:</strong> {date ? formatDisplayDate(date) : 'Chưa chọn'}
                        </div>
                        <div className="text-sm text-blue-800 mb-2">
                          <strong>Ngày trả phòng:</strong> {endDate ? formatDisplayDate(endDate) : 'Chưa chọn'}
                        </div>
                        {date && !endDate && (
                          <button
                            type="button"
                            onClick={() => setSelectingEndDate(true)}
                            className="text-sm text-blue-600 hover:text-blue-800 underline"
                          >
                            Nhấp vào lịch để chọn ngày trả phòng
                          </button>
                        )}
                      </div>
                    )}

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">
                          {bookingMode === 'hourly' ? 'Giờ bắt đầu' : 'Giờ nhận phòng'}
                        </label>
                        <select
                          value={startTime}
                          onChange={(event) => handleStartTimeChange(event.target.value)}
                          disabled={!date}
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-mushroom-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        >
                          <option value="">Chọn giờ</option>
                          {timeSlots.map((time) => (
                            <option
                              key={time}
                              value={time}
                              disabled={isStartTimeDisabled(time)}
                            >
                              {time}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">
                          {bookingMode === 'hourly' ? 'Giờ kết thúc' : 'Giờ trả phòng'}
                        </label>
                        <select
                          value={endTime}
                          onChange={(event) => onEndTimeChange(event.target.value)}
                          disabled={!date || !startTime || (bookingMode === 'multiday' && !endDate)}
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-mushroom-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        >
                          <option value="">Chọn giờ</option>
                          {timeSlots.map((time) => (
                            <option
                              key={time}
                              value={time}
                              disabled={isEndTimeDisabled(time)}
                            >
                              {time}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Quick Select Options */}
                    <div className="mt-6">
                      <h5 className="text-sm font-semibold text-gray-700 mb-3">
                        ⚡ Chọn nhanh
                      </h5>
                      <div className="grid grid-cols-1 gap-2">
                        {bookingMode === 'hourly' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleQuickSelect(0, '09:00', '12:00')}
                              className="px-4 py-3 text-sm bg-gray-50 hover:bg-mushroom-50 text-gray-700 rounded-lg transition-colors text-left border border-gray-200 hover:border-mushroom-300"
                            >
                              🌅 Hôm nay, 09:00 - 12:00 (3h)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickSelect(0, '13:00', '17:00')}
                              className="px-4 py-3 text-sm bg-gray-50 hover:bg-mushroom-50 text-gray-700 rounded-lg transition-colors text-left border border-gray-200 hover:border-mushroom-300"
                            >
                              🌞 Hôm nay, 13:00 - 17:00 (4h)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickSelect(1, '09:00', '12:00')}
                              className="px-4 py-3 text-sm bg-gray-50 hover:bg-mushroom-50 text-gray-700 rounded-lg transition-colors text-left border border-gray-200 hover:border-mushroom-300"
                            >
                              🌄 Ngày mai, 09:00 - 12:00 (3h)
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleQuickSelect(0, '15:00', '11:00', 'multiday')}
                              className="px-4 py-3 text-sm bg-gray-50 hover:bg-mushroom-50 text-gray-700 rounded-lg transition-colors text-left border border-gray-200 hover:border-mushroom-300"
                            >
                              🏨 Hôm nay 15:00 - Ngày mai 11:00
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickSelect(1, '15:00', '11:00', 'multiday')}
                              className="px-4 py-3 text-sm bg-gray-50 hover:bg-mushroom-50 text-gray-700 rounded-lg transition-colors text-left border border-gray-200 hover:border-mushroom-300"
                            >
                              🌙 Ngày mai 15:00 - Ngày kia 11:00
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onDateChange('');
                            onStartTimeChange('');
                            onEndTimeChange('');
                            if (onEndDateChange) {
                              onEndDateChange('');
                            }
                            setSelectingEndDate(false);
                          }}
                          className="px-4 py-3 text-sm bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors text-left border border-red-200 hover:border-red-300 mt-2"
                        >
                          🔄 Xóa lựa chọn
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-2xl">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    {bookingMode === 'hourly' ? (
                      <>
                        {!date && 'Vui lòng chọn ngày đặt phòng'}
                        {date && !startTime && 'Chọn giờ bắt đầu'}
                        {date && startTime && !endTime && `Chọn giờ kết thúc (tối thiểu ${minDurationHours} giờ)`}
                        {hasValidSlot && `✅ ${getDisplayText()}`}
                      </>
                    ) : (
                      <>
                        {!date && 'Vui lòng chọn ngày nhận phòng'}
                        {date && !endDate && 'Chọn ngày trả phòng'}
                        {date && endDate && !startTime && 'Chọn giờ nhận phòng'}
                        {date && endDate && startTime && !endTime && 'Chọn giờ trả phòng'}
                        {hasValidSlot && `✅ ${getDisplayText()}`}
                      </>
                    )}
                  </p>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      disabled={!hasValidSlot}
                      onClick={handleConfirm}
                      className="px-6 py-2 bg-mushroom-500 text-white rounded-lg hover:bg-mushroom-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
                    >
                      Xác nhận
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default DateRangePicker;