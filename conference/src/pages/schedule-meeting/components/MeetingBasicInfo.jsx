import React from 'react';
import Input from '../../../components/ui/Input';

const MeetingBasicInfo = ({ formData, onChange, errors }) => {
  const handleInputChange = (field) => (e) => {
    onChange(field, e?.target?.value);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 elevation-1">
      <h3 className="text-lg font-semibold text-foreground mb-4">Meeting Information</h3>
      <div className="space-y-4">
        <Input
          label="Meeting Title"
          type="text"
          placeholder="Enter meeting title"
          value={formData?.title}
          onChange={handleInputChange('title')}
          error={errors?.title}
          required
        />
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Description
          </label>
          <textarea
            className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            rows="4"
            placeholder="Add meeting description (optional)"
            value={formData?.description}
            onChange={handleInputChange('description')}
          />
        </div>
      </div>
    </div>
  );
};

export default MeetingBasicInfo;