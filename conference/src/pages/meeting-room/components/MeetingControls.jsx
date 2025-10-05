import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MeetingControls = ({
  isAudioEnabled = true,
  isVideoEnabled = true,
  isScreenSharing = false,
  isChatOpen = false,
  isParticipantsOpen = false,
  isRecording = false,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onToggleChat,
  onToggleParticipants,
  onToggleRecording,
  onShowReactions,
  onLeaveMeeting,
  className = ''
}) => {
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  const reactions = [
    { emoji: '👍', name: 'thumbs-up' },
    { emoji: '👏', name: 'clap' },
    { emoji: '😄', name: 'smile' },
    { emoji: '😮', name: 'surprised' },
    { emoji: '❤️', name: 'heart' },
    { emoji: '🎉', name: 'party' }
  ];

  const handleReactionClick = (reaction) => {
    onShowReactions(reaction);
    setShowReactionPicker(false);
  };

  const handleMoreOptionsToggle = () => {
    setShowMoreOptions(!showMoreOptions);
  };

  return (
    <div className={`bg-card border-t border-border elevation-2 ${className}`}>
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left Controls */}
        <div className="flex items-center space-x-2">
          {/* Audio Toggle */}
          <Button
            variant={isAudioEnabled ? "default" : "destructive"}
            size="lg"
            onClick={onToggleAudio}
            iconName={isAudioEnabled ? "Mic" : "MicOff"}
            iconSize={20}
            className="w-12 h-12 rounded-full"
          />

          {/* Video Toggle */}
          <Button
            variant={isVideoEnabled ? "default" : "destructive"}
            size="lg"
            onClick={onToggleVideo}
            iconName={isVideoEnabled ? "Video" : "VideoOff"}
            iconSize={20}
            className="w-12 h-12 rounded-full"
          />

          {/* Screen Share */}
          <Button
            variant={isScreenSharing ? "success" : "outline"}
            size="lg"
            onClick={onToggleScreenShare}
            iconName="Monitor"
            iconSize={20}
            className="w-12 h-12 rounded-full"
          />
        </div>

        {/* Center Controls */}
        <div className="flex items-center space-x-2">
          {/* Chat Toggle */}
          <div className="relative">
            <Button
              variant={isChatOpen ? "default" : "outline"}
              size="default"
              onClick={onToggleChat}
              iconName="MessageSquare"
              iconPosition="left"
              iconSize={18}
            >
              Chat
            </Button>
          </div>

          {/* Participants */}
          <Button
            variant={isParticipantsOpen ? "default" : "outline"}
            size="default"
            onClick={onToggleParticipants}
            iconName="Users"
            iconPosition="left"
            iconSize={18}
          >
            Participants
          </Button>

          {/* Reactions */}
          <div className="relative">
            <Button
              variant="outline"
              size="default"
              onClick={() => setShowReactionPicker(!showReactionPicker)}
              iconName="Smile"
              iconPosition="left"
              iconSize={18}
            >
              React
            </Button>

            {/* Reaction Picker */}
            {showReactionPicker && (
              <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-popover border border-border rounded-lg elevation-3 p-3">
                <div className="flex space-x-2">
                  {reactions.map((reaction) => (
                    <button
                      key={reaction.name}
                      onClick={() => handleReactionClick(reaction)}
                      className="w-10 h-10 rounded-lg hover:bg-muted transition-colors duration-200 flex items-center justify-center text-xl"
                    >
                      {reaction.emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* More Options */}
          <div className="relative">
            <Button
              variant="outline"
              size="default"
              onClick={handleMoreOptionsToggle}
              iconName="MoreVertical"
              iconSize={18}
            />

            {/* More Options Menu */}
            {showMoreOptions && (
              <div className="absolute bottom-full mb-2 right-0 w-48 bg-popover border border-border rounded-lg elevation-3 py-2">
                <button
                  onClick={() => {
                    onToggleRecording();
                    setShowMoreOptions(false);
                  }}
                  className="w-full flex items-center px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors duration-200"
                >
                  <Icon name={isRecording ? "StopCircle" : "Circle"} size={16} className="mr-3" />
                  {isRecording ? 'Stop Recording' : 'Start Recording'}
                </button>
                <div className="border-t border-border my-1" />
                <button
                  onClick={() => {
                    console.log('Fullscreen toggle');
                    setShowMoreOptions(false);
                  }}
                  className="w-full flex items-center px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors duration-200"
                >
                  <Icon name="Maximize" size={16} className="mr-3" />
                  Fullscreen
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center space-x-2">
          {/* Recording Indicator */}
          {isRecording && (
            <div className="flex items-center space-x-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">Recording</span>
            </div>
          )}

          {/* Leave Meeting */}
          <Button
            variant="destructive"
            size="lg"
            onClick={onLeaveMeeting}
            iconName="PhoneOff"
            iconSize={20}
            className="w-12 h-12 rounded-full"
          />
        </div>
      </div>
      
      {/* Mobile Controls */}
      <div className="lg:hidden border-t border-border px-4 py-3">
        <div className="flex items-center justify-center space-x-4">
          <Button
            variant={isAudioEnabled ? "default" : "destructive"}
            size="sm"
            onClick={onToggleAudio}
            iconName={isAudioEnabled ? "Mic" : "MicOff"}
            iconSize={16}
            className="w-10 h-10 rounded-full"
          />
          <Button
            variant={isVideoEnabled ? "default" : "destructive"}
            size="sm"
            onClick={onToggleVideo}
            iconName={isVideoEnabled ? "Video" : "VideoOff"}
            iconSize={16}
            className="w-10 h-10 rounded-full"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleChat}
            iconName="MessageSquare"
            iconSize={16}
            className="w-10 h-10 rounded-full"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleParticipants}
            iconName="Users"
            iconSize={16}
            className="w-10 h-10 rounded-full"
          />
          <Button
            variant="destructive"
            size="sm"
            onClick={onLeaveMeeting}
            iconName="PhoneOff"
            iconSize={16}
            className="w-10 h-10 rounded-full"
          />
        </div>
      </div>
    </div>
  );
};

export default MeetingControls;