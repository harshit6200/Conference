import React from 'react';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';

const DateTimeSelector = ({ formData, onChange, errors }) => {
  const timezoneOptions = [
    { value: 'UTC-8', label: 'Pacific Time (PT)' },
    { value: 'UTC-5', label: 'Eastern Time (ET)' },
    { value: 'UTC+0', label: 'Greenwich Mean Time (GMT)' },
    { value: 'UTC+1', label: 'Central European Time (CET)' },
    { value: 'UTC+5:30', label: 'India Standard Time (IST)' },
    { value: 'UTC+8', label: 'China Standard Time (CST)' },
  ];

  const durationOptions = [
    { value: '15', label: '15 minutes' },
    { value: '30', label: '30 minutes' },
    { value: '45', label: '45 minutes' },
    { value: '60', label: '1 hour' },
    { value: '90', label: '1.5 hours' },
    { value: '120', label: '2 hours' },
    { value: '180', label: '3 hours' },
    { value: 'custom', label: 'Custom duration' },
  ];

  const recurrenceOptions = [
    { value: 'none', label: 'No repeat' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'custom', label: 'Custom' },
  ];

  const handleInputChange = (field) => (e) => {
    onChange(field, e?.target?.value);
  };

  const handleSelectChange = (field) => (value) => {
    onChange(field, value);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 elevation-1">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
        <Icon name="Calendar" size={20} className="mr-2" />
        Date & Time
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Date"
          type="date"
          value={formData?.date}
          onChange={handleInputChange('date')}
          error={errors?.date}
          required
        />
        
        <Input
          label="Start Time"
          type="time"
          value={formData?.startTime}
          onChange={handleInputChange('startTime')}
          error={errors?.startTime}
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <Select
          label="Duration"
          options={durationOptions}
          value={formData?.duration}
          onChange={handleSelectChange('duration')}
          placeholder="Select duration"
        />
        
        <Select
          label="Timezone"
          options={timezoneOptions}
          value={formData?.timezone}
          onChange={handleSelectChange('timezone')}
          placeholder="Select timezone"
          searchable
        />
      </div>
      {formData?.duration === 'custom' && (
        <div className="mt-4">
          <Input
            label="Custom Duration (minutes)"
            type="number"
            placeholder="Enter duration in minutes"
            value={formData?.customDuration}
            onChange={handleInputChange('customDuration')}
            min="1"
            max="480"
          />
        </div>
      )}
      <div className="mt-4">
        <Select
          label="Recurrence"
          options={recurrenceOptions}
          value={formData?.recurrence}
          onChange={handleSelectChange('recurrence')}
          placeholder="Select recurrence"
        />
      </div>
      {formData?.recurrence !== 'none' && formData?.recurrence !== 'custom' && (
        <div className="mt-4 p-4 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">
            This meeting will repeat {formData?.recurrence} starting from {formData?.date}
          </p>
        </div>
      )}
    </div>
  );
};

export default DateTimeSelector;