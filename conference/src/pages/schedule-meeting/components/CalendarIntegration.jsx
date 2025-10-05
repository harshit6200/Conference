import React, { useState, useEffect } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const CalendarIntegration = ({ formData }) => {
  const [conflicts, setConflicts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  // Mock calendar events for demonstration
  const mockCalendarEvents = [
    {
      id: 1,
      title: 'Team Standup',
      start: '2025-08-21T09:00:00',
      end: '2025-08-21T09:30:00',
      type: 'meeting'
    },
    {
      id: 2,
      title: 'Project Review',
      start: '2025-08-21T14:00:00',
      end: '2025-08-21T15:30:00',
      type: 'meeting'
    },
    {
      id: 3,
      title: 'Client Call',
      start: '2025-08-22T10:00:00',
      end: '2025-08-22T11:00:00',
      type: 'call'
    }
  ];

  const checkForConflicts = () => {
    if (!formData?.date || !formData?.startTime) return;

    const meetingStart = new Date(`${formData.date}T${formData.startTime}`);
    const duration = formData?.duration === 'custom' ? 
      parseInt(formData?.customDuration) : parseInt(formData?.duration);
    const meetingEnd = new Date(meetingStart.getTime() + duration * 60000);

    const foundConflicts = mockCalendarEvents?.filter(event => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      
      return (meetingStart < eventEnd && meetingEnd > eventStart);
    });

    setConflicts(foundConflicts);

    // Generate alternative time suggestions
    if (foundConflicts?.length > 0) {
      const alternativeTimes = [
        new Date(meetingStart.getTime() + 2 * 60 * 60 * 1000), // 2 hours later
        new Date(meetingStart.getTime() - 1 * 60 * 60 * 1000), // 1 hour earlier
        new Date(meetingStart.getTime() + 24 * 60 * 60 * 1000), // Next day same time
      ];

      setSuggestions(alternativeTimes?.map(time => ({
        date: time?.toISOString()?.split('T')?.[0],
        time: time?.toTimeString()?.slice(0, 5),
        label: time?.toLocaleString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      })));
    } else {
      setSuggestions([]);
    }
  };

  React.useEffect(() => {
    checkForConflicts();
  }, [formData?.date, formData?.startTime, formData?.duration, formData?.customDuration]);

  const handleSuggestionClick = (suggestion) => {
    // This would typically call the parent's onChange function console.log('Selected suggestion:', suggestion);
  };

  const handleCalendarSync = (provider) => {
    console.log(`Syncing with ${provider} calendar`);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 elevation-1">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
        <Icon name="CalendarDays" size={20} className="mr-2" />
        Calendar Integration
      </h3>
      {/* Calendar Sync Options */}
      <div className="mb-6">
        <h4 className="text-md font-medium text-foreground mb-3">Sync with Calendar</h4>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCalendarSync('google')}
            iconName="Calendar"
            iconPosition="left"
          >
            Google Calendar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCalendarSync('outlook')}
            iconName="Calendar"
            iconPosition="left"
          >
            Outlook
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCalendarSync('apple')}
            iconName="Calendar"
            iconPosition="left"
          >
            Apple Calendar
          </Button>
        </div>
      </div>
      {/* Availability Check */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-md font-medium text-foreground">Availability Check</h4>
          <Button
            variant="ghost"
            size="sm"
            onClick={checkForConflicts}
            iconName="RefreshCw"
            iconSize={16}
          >
            Refresh
          </Button>
        </div>

        {formData?.date && formData?.startTime ? (
          <div>
            {conflicts?.length === 0 ? (
              <div className="flex items-center p-3 bg-success/10 border border-success/20 rounded-md">
                <Icon name="CheckCircle" size={16} className="mr-2 text-success" />
                <span className="text-sm text-success">No conflicts found - time slot is available</span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center p-3 bg-warning/10 border border-warning/20 rounded-md">
                  <Icon name="AlertTriangle" size={16} className="mr-2 text-warning" />
                  <span className="text-sm text-warning">
                    {conflicts?.length} conflict{conflicts?.length > 1 ? 's' : ''} found
                  </span>
                </div>

                {/* Conflict Details */}
                <div className="space-y-2">
                  {conflicts?.map((conflict) => (
                    <div key={conflict?.id} className="p-3 bg-muted rounded-md">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-foreground">{conflict?.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(conflict.start)?.toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })} - {new Date(conflict.end)?.toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div className="flex items-center">
                          <Icon 
                            name={conflict?.type === 'meeting' ? 'Users' : 'Phone'} 
                            size={16} 
                            className="text-muted-foreground" 
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 bg-muted rounded-md">
            <p className="text-sm text-muted-foreground">
              Select date and time to check for conflicts
            </p>
          </div>
        )}
      </div>
      {/* Alternative Time Suggestions */}
      {suggestions?.length > 0 && (
        <div>
          <h4 className="text-md font-medium text-foreground mb-3">Suggested Alternative Times</h4>
          <div className="space-y-2">
            {suggestions?.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full p-3 text-left bg-muted hover:bg-secondary rounded-md transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{suggestion?.label}</span>
                  <Icon name="ArrowRight" size={16} className="text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      {/* Quick Actions */}
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="sm"
            iconName="Download"
            iconPosition="left"
          >
            Export to Calendar
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconName="Share"
            iconPosition="left"
          >
            Share Calendar Link
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CalendarIntegration;