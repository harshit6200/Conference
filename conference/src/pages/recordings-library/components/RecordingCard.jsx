import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const RecordingCard = ({ recording, onPlay, onDownload, onShare, onDelete }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  return (
    <div className="bg-card border border-border rounded-lg p-4 elevation-1 hover:elevation-2 transition-all duration-200">
      {/* Thumbnail and Play Button */}
      <div className="relative mb-3">
        <div className="aspect-video bg-muted rounded-md overflow-hidden">
          <Image
            src={recording?.thumbnail}
            alt={`${recording?.title} thumbnail`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
            <Button
              variant="default"
              size="lg"
              onClick={() => onPlay(recording)}
              iconName="Play"
              iconSize={24}
              className="rounded-full w-12 h-12 p-0"
            />
          </div>
        </div>
        <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
          {formatDuration(recording?.duration)}
        </div>
      </div>
      {/* Recording Info */}
      <div className="space-y-2">
        <h3 className="font-semibold text-foreground text-sm line-clamp-2">{recording?.title}</h3>
        
        <div className="flex items-center text-xs text-muted-foreground space-x-3">
          <span>{formatDate(recording?.date)}</span>
          <span>•</span>
          <span>{recording?.participants} participants</span>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{formatFileSize(recording?.fileSize)}</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            recording?.quality === 'HD' ?'bg-success/10 text-success' 
              : recording?.quality === 'SD' ?'bg-warning/10 text-warning' :'bg-muted text-muted-foreground'
          }`}>
            {recording?.quality}
          </span>
        </div>
      </div>
      {/* Actions */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPlay(recording)}
            iconName="Play"
            iconSize={16}
            className="px-2"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDownload(recording)}
            iconName="Download"
            iconSize={16}
            className="px-2"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onShare(recording)}
            iconName="Share"
            iconSize={16}
            className="px-2"
          />
        </div>

        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            iconName="MoreVertical"
            iconSize={16}
            className="px-2"
          />
          
          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-32 bg-popover border border-border rounded-md elevation-3 z-10">
              <div className="py-1">
                <button
                  onClick={() => {
                    onDelete(recording);
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center px-3 py-2 text-sm text-error hover:bg-muted transition-colors duration-200"
                >
                  <Icon name="Trash2" size={14} className="mr-2" />
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecordingCard;