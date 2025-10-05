import React, { useState } from 'react';

import Button from '../../../components/ui/Button';

const CalendarWidget = ({ events, onDateSelect, onEventClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const today = new Date();
  const currentMonth = currentDate?.getMonth();
  const currentYear = currentDate?.getFullYear();
  
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
  const firstDayOfWeek = firstDayOfMonth?.getDay();
  const daysInMonth = lastDayOfMonth?.getDate();
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const navigateMonth = (direction) => {
    setCurrentDate(new Date(currentYear, currentMonth + direction, 1));
  };
  
  const getEventsForDate = (date) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1)?.padStart(2, '0')}-${String(date)?.padStart(2, '0')}`;
    return events?.filter(event => event?.date === dateStr);
  };
  
  const isToday = (date) => {
    return today?.getDate() === date && 
           today?.getMonth() === currentMonth && 
           today?.getFullYear() === currentYear;
  };
  
  const renderCalendarDays = () => {
    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days?.push(<div key={`empty-${i}`} className="h-8" />);
    }
    
    // Days of the month
    for (let date = 1; date <= daysInMonth; date++) {
      const dayEvents = getEventsForDate(date);
      const hasEvents = dayEvents?.length > 0;
      
      days?.push(
        <button
          key={date}
          onClick={() => onDateSelect && onDateSelect(new Date(currentYear, currentMonth, date))}
          className={`h-8 w-8 text-xs rounded-md flex items-center justify-center relative transition-colors duration-200 hover:bg-muted ${
            isToday(date) 
              ? 'bg-primary text-primary-foreground font-medium' 
              : hasEvents 
                ? 'bg-accent/10 text-accent font-medium' :'text-foreground hover:bg-muted'
          }`}
        >
          {date}
          {hasEvents && (
            <div className="absolute bottom-0.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-current rounded-full" />
          )}
        </button>
      );
    }
    
    return days;
  };
  
  return (
    <div className="bg-card border border-border rounded-lg p-4 elevation-1">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground text-sm">
          {monthNames?.[currentMonth]} {currentYear}
        </h3>
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="xs"
            onClick={() => navigateMonth(-1)}
            iconName="ChevronLeft"
            iconSize={14}
            className="p-1.5"
          />
          <Button
            variant="ghost"
            size="xs"
            onClick={() => navigateMonth(1)}
            iconName="ChevronRight"
            iconSize={14}
            className="p-1.5"
          />
        </div>
      </div>
      {/* Day Names */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames?.map(day => (
          <div key={day} className="h-6 flex items-center justify-center text-xs font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>
      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {renderCalendarDays()}
      </div>
      {/* Today's Events */}
      <div className="border-t border-border pt-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-medium text-foreground">Today's Meetings</h4>
          <span className="text-xs text-muted-foreground">
            {getEventsForDate(today?.getDate())?.length} events
          </span>
        </div>
        
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {getEventsForDate(today?.getDate())?.slice(0, 3)?.map((event, index) => (
            <button
              key={index}
              onClick={() => onEventClick && onEventClick(event)}
              className="w-full text-left p-2 rounded-md bg-muted/50 hover:bg-muted transition-colors duration-200"
            >
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{event?.title}</p>
                  <p className="text-xs text-muted-foreground">{event?.time}</p>
                </div>
              </div>
            </button>
          ))}
          
          {getEventsForDate(today?.getDate())?.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-2">No meetings today</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarWidget;