import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Image from '../../../components/AppImage';

const ParticipantsPanel = ({ 
  isOpen = false, 
  onClose,
  participants = [],
  currentUserRole = 'participant',
  className = '' 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);

  const filteredParticipants = participants.filter(participant =>
    participant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isHost = currentUserRole === 'host';

  const handleParticipantAction = (participantId, action) => {
    console.log(`${action} participant:`, participantId);
  };

  const formatJoinTime = (date) => {
    const diffInMinutes = Math.floor((new Date() - date) / (1000 * 60));
    if (diffInMinutes < 1) return 'Just joined';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    return `${diffInHours}h ago`;
  };

  if (!isOpen) return null;

  return (
    <div className={`bg-card border-l border-border flex flex-col h-full ${className}`}>
      {/* Panel Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <Icon name="Users" size={20} className="text-primary" />
          <h3 className="font-semibold text-foreground">Participants</h3>
          <span className="text-sm text-muted-foreground">({participants.length})</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          iconName="X"
          iconSize={16}
          className="w-8 h-8"
        />
      </div>
      
      {/* Search and Actions */}
      <div className="p-4 border-b border-border space-y-3">
        <Input
          type="search"
          placeholder="Search participants..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full"
        />
        
        {isHost && (
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowInviteModal(true)}
              iconName="UserPlus"
              iconPosition="left"
              iconSize={14}
              fullWidth
            >
              Invite
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleParticipantAction('all', 'mute')}
              iconName="MicOff"
              iconPosition="left"
              iconSize={14}
              fullWidth
            >
              Mute All
            </Button>
          </div>
        )}
      </div>
      
      {/* Participants List */}
      <div className="flex-1 overflow-y-auto">
        {filteredParticipants.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="Users" size={48} className="mx-auto text-muted-foreground opacity-50 mb-4" />
            <p className="text-muted-foreground">No participants found</p>
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {filteredParticipants.map((participant) => (
              <div
                key={participant.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors duration-200"
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <Image
                        src={participant.avatar}
                        alt={participant.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {/* Connection Quality Indicator */}
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-card ${
                      participant.connectionQuality === 'excellent' ? 'bg-green-500' :
                      participant.connectionQuality === 'good' ? 'bg-green-400' :
                      participant.connectionQuality === 'fair' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                  </div>

                  {/* Participant Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <p className="font-medium text-foreground truncate">
                        {participant.name}
                        {participant.isYou && ' (You)'}
                      </p>
                      {participant.role === 'host' && (
                        <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded">
                          Host
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {formatJoinTime(new Date())}
                    </p>
                  </div>

                  {/* Status Icons */}
                  <div className="flex items-center space-x-1 flex-shrink-0">
                    {participant.isHandRaised && (
                      <div className="w-6 h-6 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center">
                        <Icon name="Hand" size={12} />
                      </div>
                    )}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      participant.audioEnabled ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      <Icon name={participant.audioEnabled ? "Mic" : "MicOff"} size={12} />
                    </div>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      participant.videoEnabled ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      <Icon name={participant.videoEnabled ? "Video" : "VideoOff"} size={12} />
                    </div>
                  </div>
                </div>

                {/* Host Actions */}
                {isHost && !participant.isYou && (
                  <div className="flex items-center space-x-1 ml-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleParticipantAction(participant.id, 'mute')}
                      iconName="MicOff"
                      iconSize={14}
                      className="w-8 h-8"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleParticipantAction(participant.id, 'remove')}
                      iconName="UserX"
                      iconSize={14}
                      className="w-8 h-8 text-red-600 hover:text-red-700"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Invite Participants</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowInviteModal(false)}
                iconName="X"
                iconSize={16}
                className="w-8 h-8"
              />
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Meeting Link
                </label>
                <div className="flex space-x-2">
                  <Input
                    type="text"
                    value="https://conference.app/room/abc-123-def"
                    readOnly
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigator.clipboard.writeText('https://conference.app/room/abc-123-def')}
                    iconName="Copy"
                    iconSize={16}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Meeting ID
                </label>
                <div className="flex space-x-2">
                  <Input
                    type="text"
                    value="123-456-789"
                    readOnly
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigator.clipboard.writeText('123-456-789')}
                    iconName="Copy"
                    iconSize={16}
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowInviteModal(false)}
              >
                Close
              </Button>
              <Button
                variant="default"
                onClick={() => {
                  console.log('Send invitations');
                  setShowInviteModal(false);
                }}
                iconName="Send"
                iconPosition="left"
                iconSize={16}
              >
                Send Invites
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParticipantsPanel;