import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Image from '../../../components/AppImage';

const ContactItem = ({ contact, onStartCall, onSendMessage }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'online':
        return 'bg-success';
      case 'busy':
        return 'bg-error';
      case 'away':
        return 'bg-warning';
      default:
        return 'bg-muted-foreground';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'online':
        return 'Available';
      case 'busy':
        return 'In a meeting';
      case 'away':
        return 'Away';
      default:
        return 'Offline';
    }
  };

  return (
    <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors duration-200">
      <div className="relative">
        <Image
          src={contact?.avatar}
          alt={contact?.name}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background ${getStatusColor(contact?.status)}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <h4 className="font-medium text-foreground text-sm truncate">{contact?.name}</h4>
          {contact?.isStarred && (
            <Icon name="Star" size={12} className="text-warning fill-current" />
          )}
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-muted-foreground">{getStatusText(contact?.status)}</span>
          {contact?.lastSeen && contact?.status === 'offline' && (
            <>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">{contact?.lastSeen}</span>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center space-x-1">
        <Button
          variant="ghost"
          size="xs"
          onClick={() => onSendMessage(contact?.id)}
          iconName="MessageCircle"
          iconSize={14}
          disabled={contact?.status === 'offline'}
          className="p-1.5"
        />
        <Button
          variant="ghost"
          size="xs"
          onClick={() => onStartCall(contact?.id)}
          iconName="Video"
          iconSize={14}
          disabled={contact?.status === 'offline' || contact?.status === 'busy'}
          className="p-1.5"
        />
      </div>
    </div>
  );
};

export default ContactItem;