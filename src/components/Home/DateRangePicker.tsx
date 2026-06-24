import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, isAfter, isBefore, parseISO } from 'date-fns';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  minDate?: Date;
}

type SelectionMode = 'start' | 'end';

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  minDate = new Date(),
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('start');

  // Parse dates
  const startDateObj = useMemo(() => startDate ? parseISO(startDate) : null, [startDate]);
  const endDateObj = useMemo(() => endDate ? parseISO(endDate) : null, [endDate]);

  // Close modal on Escape key and prevent body scroll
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

  // Generate calendar days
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

  const handleDateClick = (date: Date) => {
    const dateString = format(date, 'yyyy-MM-dd');

    if (selectionMode === 'start') {
      onStartDateChange(dateString);
      if (endDateObj && isAfter(date, endDateObj)) {
        onEndDateChange('');
      }
      setSelectionMode('end');
    } else {
      if (startDateObj && isBefore(date, startDateObj)) {
        onEndDateChange(format(startDateObj, 'yyyy-MM-dd'));
        onStartDateChange(dateString);
      } else {
        onEndDateChange(dateString);
      }
      // Don't close immediately - let user review selection
      setSelectionMode('start');
    }
  };

  const isDateInRange = (date: Date) => {
    if (!startDateObj || !endDateObj) return false;
    return isAfter(date, startDateObj) && isBefore(date, endDateObj);
  };

  const isDateDisabled = (date: Date) => {
    return isBefore(date, minDate);
  };

  const handleQuickSelect = (days: number) => {
    const start = new Date();
    const end = addDays(start, days);
    onStartDateChange(format(start, 'yyyy-MM-dd'));
    onEndDateChange(format(end, 'yyyy-MM-dd'));
    setSelectionMode('start');
  };

  const handleConfirm = () => {
    if (startDate && endDate) {
      setIsOpen(false);
    }
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '—';
    return format(parseISO(dateStr), 'MMM dd, yyyy');
  };

  return (
    <>
      {/* Input Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full px-4 py-3 border border-mushroom-300 rounded-lg bg-white hover:border-mushroom-400 focus:outline-none focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors text-left flex items-center justify-between group"
      >
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-mushroom-600 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-gray-700">
            {startDate && endDate ? (
              <>
                <span className="font-semibold">{formatDisplayDate(startDate)}</span>
                {' '}&mdash;{' '}
                <span className="font-semibold">{formatDisplayDate(endDate)}</span>
              </>
            ) : (
              <span className="text-gray-500">Select dates</span>
            )}
          </span>
        </div>
        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Modal Calendar */}
      {isOpen && createPortal(
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-mushroom-500 to-mushroom-600 text-white px-6 py-5 rounded-t-3xl z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-display font-bold mb-1">Select Your Dates</h2>
                  <p className="text-mushroom-100 text-sm">
                    {selectionMode === 'start' 
                      ? 'Choose your check-in date' 
                      : 'Choose your check-out date'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  aria-label="Close modal"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {/* Selected Dates Display */}
              {(startDate || endDate) && (
                <div className="mb-6 p-4 bg-mushroom-50 rounded-xl border border-mushroom-200">
                  <div className="flex items-center justify-center gap-4">
                    <div className="text-center">
                      <p className="text-xs text-gray-600 mb-1">Check-in</p>
                      <p className="text-lg font-semibold text-mushroom-700">
                        {startDate ? formatDisplayDate(startDate) : '—'}
                      </p>
                    </div>
                    <svg className="w-6 h-6 text-mushroom-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                    <div className="text-center">
                      <p className="text-xs text-gray-600 mb-1">Check-out</p>
                      <p className="text-lg font-semibold text-mushroom-700">
                        {endDate ? formatDisplayDate(endDate) : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar Section */}
                <div className="lg:col-span-2">
                  {/* Month Navigation */}
                  <div className="flex items-center justify-between mb-6">
                    <button
                      type="button"
                      onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                      className="p-2 hover:bg-mushroom-50 rounded-lg transition-colors"
                      aria-label="Previous month"
                    >
                      <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <h3 className="text-xl font-bold text-mushroom-800">
                      {format(currentMonth, 'MMMM yyyy')}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                      className="p-2 hover:bg-mushroom-50 rounded-lg transition-colors"
                      aria-label="Next month"
                    >
                      <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>

                  {/* Weekday Headers */}
                  <div className="grid grid-cols-7 gap-2 mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                      <div key={index} className="text-center text-sm font-semibold text-gray-600 py-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-2">
                    {calendarDays.map((day, index) => {
                      const isCurrentMonth = isSameMonth(day, currentMonth);
                      const isSelected = (startDateObj && isSameDay(day, startDateObj)) || (endDateObj && isSameDay(day, endDateObj));
                      const isInRange = isDateInRange(day);
                      const isDisabled = isDateDisabled(day);
                      const isToday = isSameDay(day, new Date());

                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => !isDisabled && handleDateClick(day)}
                          disabled={isDisabled}
                          className={`
                            relative p-3 text-center text-sm rounded-xl transition-all font-medium
                            ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-700'}
                            ${isDisabled ? 'text-gray-300 cursor-not-allowed opacity-50' : 'hover:bg-mushroom-100 cursor-pointer hover:scale-110'}
                            ${isSelected ? 'bg-mushroom-500 text-white font-bold hover:bg-mushroom-600 scale-110' : ''}
                            ${isInRange ? 'bg-mushroom-100 text-mushroom-700' : ''}
                            ${isToday && !isSelected ? 'ring-2 ring-mushroom-400 font-bold' : ''}
                          `}
                        >
                          {format(day, 'd')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Select Sidebar */}
                <div className="lg:border-l lg:pl-6 space-y-3">
                  <h4 className="text-sm font-bold text-gray-700 mb-4">Quick Select</h4>
                  
                  <button
                    type="button"
                    onClick={() => handleQuickSelect(1)}
                    className="w-full px-4 py-3 text-sm bg-gray-100 hover:bg-mushroom-100 text-gray-700 hover:text-mushroom-700 rounded-lg transition-colors text-left font-medium"
                  >
                    🌙 Tomorrow (1 night)
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleQuickSelect(2)}
                    className="w-full px-4 py-3 text-sm bg-gray-100 hover:bg-mushroom-100 text-gray-700 hover:text-mushroom-700 rounded-lg transition-colors text-left font-medium"
                  >
                    🎉 Weekend (2 nights)
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleQuickSelect(7)}
                    className="w-full px-4 py-3 text-sm bg-gray-100 hover:bg-mushroom-100 text-gray-700 hover:text-mushroom-700 rounded-lg transition-colors text-left font-medium"
                  >
                    📅 Week (7 nights)
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleQuickSelect(14)}
                    className="w-full px-4 py-3 text-sm bg-gray-100 hover:bg-mushroom-100 text-gray-700 hover:text-mushroom-700 rounded-lg transition-colors text-left font-medium"
                  >
                    🌴 Two Weeks (14 nights)
                  </button>

                  <div className="pt-4 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => {
                        onStartDateChange('');
                        onEndDateChange('');
                        setSelectionMode('start');
                      }}
                      className="w-full px-4 py-3 text-sm bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors text-left font-medium"
                    >
                      🔄 Reset Dates
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 rounded-b-3xl border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                {startDate && endDate ? '✅ Dates selected' : '👆 Select your dates above'}
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={!startDate || !endDate}
                  className="px-6 py-2 text-sm bg-mushroom-500 hover:bg-mushroom-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
                >
                  Confirm Dates
                </button>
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
