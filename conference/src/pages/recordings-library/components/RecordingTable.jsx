import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';

const RecordingTable = ({ recordings, selectedRecordings, onSelectionChange, onPlay, onDownload, onShare, onDelete, onSort, sortConfig }) => {
  const [expandedRows, setExpandedRows] = useState(new Set());

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes?.toString()?.padStart(2, '0')}:${secs?.toString()?.padStart(2, '0')}`;
    }
    return `${minutes}:${secs?.toString()?.padStart(2, '0')}`;
  };

  const formatFileSize = (bytes) => {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes?.[i];
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })?.format(new Date(date));
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      onSelectionChange(recordings?.map(r => r?.id));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectRecording = (recordingId, checked) => {
    if (checked) {
      onSelectionChange([...selectedRecordings, recordingId]);
    } else {
      onSelectionChange(selectedRecordings?.filter(id => id !== recordingId));
    }
  };

  const toggleRowExpansion = (recordingId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded?.has(recordingId)) {
      newExpanded?.delete(recordingId);
    } else {
      newExpanded?.add(recordingId);
    }
    setExpandedRows(newExpanded);
  };

  const getSortIcon = (column) => {
    if (sortConfig?.key !== column) {
      return <Icon name="ArrowUpDown" size={14} className="text-muted-foreground" />;
    }
    return sortConfig?.direction === 'asc' 
      ? <Icon name="ArrowUp" size={14} className="text-primary" />
      : <Icon name="ArrowDown" size={14} className="text-primary" />;
  };

  const allSelected = recordings?.length > 0 && selectedRecordings?.length === recordings?.length;
  const someSelected = selectedRecordings?.length > 0 && selectedRecordings?.length < recordings?.length;

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted border-b border-border">
            <tr>
              <th className="w-12 px-4 py-3">
                <Checkbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={(e) => handleSelectAll(e?.target?.checked)}
                />
              </th>
              <th className="text-left px-4 py-3 font-medium text-foreground">
                <button
                  onClick={() => onSort('title')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors duration-200"
                >
                  <span>Recording</span>
                  {getSortIcon('title')}
                </button>
              </th>
              <th className="text-left px-4 py-3 font-medium text-foreground">
                <button
                  onClick={() => onSort('date')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors duration-200"
                >
                  <span>Date</span>
                  {getSortIcon('date')}
                </button>
              </th>
              <th className="text-left px-4 py-3 font-medium text-foreground">
                <button
                  onClick={() => onSort('duration')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors duration-200"
                >
                  <span>Duration</span>
                  {getSortIcon('duration')}
                </button>
              </th>
              <th className="text-left px-4 py-3 font-medium text-foreground">
                <button
                  onClick={() => onSort('participants')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors duration-200"
                >
                  <span>Participants</span>
                  {getSortIcon('participants')}
                </button>
              </th>
              <th className="text-left px-4 py-3 font-medium text-foreground">
                <button
                  onClick={() => onSort('fileSize')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors duration-200"
                >
                  <span>Size</span>
                  {getSortIcon('fileSize')}
                </button>
              </th>
              <th className="text-left px-4 py-3 font-medium text-foreground">Quality</th>
              <th className="w-32 px-4 py-3 font-medium text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {recordings?.map((recording) => (
              <React.Fragment key={recording?.id}>
                <tr className="border-b border-border hover:bg-muted/50 transition-colors duration-200">
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selectedRecordings?.includes(recording?.id)}
                      onChange={(e) => handleSelectRecording(recording?.id, e?.target?.checked)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-3">
                      <div className="relative w-16 h-10 bg-muted rounded overflow-hidden flex-shrink-0">
                        <Image
                          src={recording?.thumbnail}
                          alt={`${recording?.title} thumbnail`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onPlay(recording)}
                            iconName="Play"
                            iconSize={12}
                            className="w-6 h-6 p-0 text-white hover:text-white hover:bg-white/20"
                          />
                        </div>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{recording?.title}</p>
                        <p className="text-xs text-muted-foreground">{recording?.host}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground">{formatDate(recording?.date)}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{formatDuration(recording?.duration)}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{recording?.participants}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{formatFileSize(recording?.fileSize)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      recording?.quality === 'HD' ?'bg-success/10 text-success' 
                        : recording?.quality === 'SD' ?'bg-warning/10 text-warning' :'bg-muted text-muted-foreground'
                    }`}>
                      {recording?.quality}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onPlay(recording)}
                        iconName="Play"
                        iconSize={14}
                        className="px-2"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDownload(recording)}
                        iconName="Download"
                        iconSize={14}
                        className="px-2"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onShare(recording)}
                        iconName="Share"
                        iconSize={14}
                        className="px-2"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleRowExpansion(recording?.id)}
                        iconName={expandedRows?.has(recording?.id) ? "ChevronUp" : "ChevronDown"}
                        iconSize={14}
                        className="px-2"
                      />
                    </div>
                  </td>
                </tr>
                {expandedRows?.has(recording?.id) && (
                  <tr className="bg-muted/30">
                    <td colSpan="8" className="px-4 py-3">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-sm text-foreground">
                            <span className="font-medium">Meeting ID:</span> {recording?.meetingId}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {recording?.description || "No description available"}
                          </p>
                          {recording?.transcript && (
                            <p className="text-xs text-muted-foreground">
                              <Icon name="FileText" size={12} className="inline mr-1" />
                              Transcript available
                            </p>
                          )}
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => onDelete(recording)}
                          iconName="Trash2"
                          iconSize={14}
                          className="px-3"
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecordingTable;