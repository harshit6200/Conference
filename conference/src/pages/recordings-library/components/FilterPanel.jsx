import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const FilterPanel = ({ filters, onFilterChange, onClearFilters, isOpen, onToggle }) => {
  const qualityOptions = [
    { value: '', label: 'All Qualities' },
    { value: 'HD', label: 'HD (1080p)' },
    { value: 'SD', label: 'SD (720p)' },
    { value: 'Low', label: 'Low (480p)' }
  ];

  const durationOptions = [
    { value: '', label: 'Any Duration' },
    { value: '0-15', label: 'Under 15 minutes' },
    { value: '15-30', label: '15-30 minutes' },
    { value: '30-60', label: '30-60 minutes' },
    { value: '60+', label: 'Over 1 hour' }
  ];

  const participantOptions = [
    { value: '', label: 'Any Size' },
    { value: '1-5', label: '1-5 participants' },
    { value: '6-10', label: '6-10 participants' },
    { value: '11-25', label: '11-25 participants' },
    { value: '25+', label: '25+ participants' }
  ];

  const handleFilterChange = (key, value) => {
    onFilterChange({
      ...filters,
      [key]: value
    });
  };

  const hasActiveFilters = Object.values(filters)?.some(value => value && value !== '');

  return (
    <div className="bg-card border border-border rounded-lg">
      {/* Filter Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <Icon name="Filter" size={20} className="text-muted-foreground" />
          <h3 className="font-medium text-foreground">Filters</h3>
          {hasActiveFilters && (
            <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
              Active
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="text-xs"
            >
              Clear All
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            iconName={isOpen ? "ChevronUp" : "ChevronDown"}
            iconSize={16}
            className="lg:hidden"
          />
        </div>
      </div>
      {/* Filter Content */}
      <div className={`${isOpen ? 'block' : 'hidden lg:block'}`}>
        <div className="p-4 space-y-4">
          {/* Date Range */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Date Range</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input
                type="date"
                placeholder="From date"
                value={filters?.startDate || ''}
                onChange={(e) => handleFilterChange('startDate', e?.target?.value)}
                className="text-sm"
              />
              <Input
                type="date"
                placeholder="To date"
                value={filters?.endDate || ''}
                onChange={(e) => handleFilterChange('endDate', e?.target?.value)}
                className="text-sm"
              />
            </div>
          </div>

          {/* Quality Filter */}
          <div className="space-y-2">
            <Select
              label="Recording Quality"
              options={qualityOptions}
              value={filters?.quality || ''}
              onChange={(value) => handleFilterChange('quality', value)}
            />
          </div>

          {/* Duration Filter */}
          <div className="space-y-2">
            <Select
              label="Meeting Duration"
              options={durationOptions}
              value={filters?.duration || ''}
              onChange={(value) => handleFilterChange('duration', value)}
            />
          </div>

          {/* Participants Filter */}
          <div className="space-y-2">
            <Select
              label="Participant Count"
              options={participantOptions}
              value={filters?.participants || ''}
              onChange={(value) => handleFilterChange('participants', value)}
            />
          </div>

          {/* Host Filter */}
          <div className="space-y-2">
            <Input
              label="Meeting Host"
              type="text"
              placeholder="Filter by host name"
              value={filters?.host || ''}
              onChange={(e) => handleFilterChange('host', e?.target?.value)}
            />
          </div>

          {/* File Size Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">File Size Range (MB)</label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="Min size"
                value={filters?.minSize || ''}
                onChange={(e) => handleFilterChange('minSize', e?.target?.value)}
                className="text-sm"
              />
              <Input
                type="number"
                placeholder="Max size"
                value={filters?.maxSize || ''}
                onChange={(e) => handleFilterChange('maxSize', e?.target?.value)}
                className="text-sm"
              />
            </div>
          </div>

          {/* Additional Options */}
          <div className="space-y-2 pt-2 border-t border-border">
            <label className="text-sm font-medium text-foreground">Additional Options</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters?.hasTranscript || false}
                  onChange={(e) => handleFilterChange('hasTranscript', e?.target?.checked)}
                  className="rounded border-border"
                />
                <span className="text-sm text-foreground">Has transcript</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters?.isShared || false}
                  onChange={(e) => handleFilterChange('isShared', e?.target?.checked)}
                  className="rounded border-border"
                />
                <span className="text-sm text-foreground">Shared recordings</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters?.hasPassword || false}
                  onChange={(e) => handleFilterChange('hasPassword', e?.target?.checked)}
                  className="rounded border-border"
                />
                <span className="text-sm text-foreground">Password protected</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;