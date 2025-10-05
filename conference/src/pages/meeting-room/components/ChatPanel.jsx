import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Image from '../../../components/AppImage';

const ChatPanel = ({ 
  isOpen = false, 
  onClose,
  className = '' 
}) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Mock chat messages
  const mockMessages = [
    {
      id: 1,
      sender: "Sarah Johnson",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150",
      content: "Good morning everyone! Ready to start the meeting?",
      timestamp: new Date(Date.now() - 1800000),
      isYou: false
    },
    {
      id: 2,
      sender: "You",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
      content: "Yes, let's begin. I have the presentation ready.",
      timestamp: new Date(Date.now() - 1500000),
      isYou: true
    },
    {
      id: 3,
      sender: "Michael Rodriguez",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      content: "Great! Can you share your screen when you're ready?",
      timestamp: new Date(Date.now() - 1200000),
      isYou: false
    },
    {
      id: 4,
      sender: "Emily Chen",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
      content: "I'll take notes during the presentation. Thanks for organizing this!",
      timestamp: new Date(Date.now() - 900000),
      isYou: false
    },
    {
      id: 5,
      sender: "You",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
      content: "Perfect! Let me know if you have any questions during the presentation.",
      timestamp: new Date(Date.now() - 600000),
      isYou: true
    }
  ];

  useEffect(() => {
    setMessages(mockMessages);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newMessage = {
      id: messages.length + 1,
      sender: "You",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
      content: message,
      timestamp: new Date(),
      isYou: true
    };

    setMessages(prev => [...prev, newMessage]);
    setMessage('');
  };

  const formatMessageTime = (date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (!isOpen) return null;

  return (
    <div className={`bg-card border-l border-border flex flex-col h-full ${className}`}>
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <Icon name="MessageSquare" size={20} className="text-primary" />
          <h3 className="font-semibold text-foreground">Meeting Chat</h3>
          <span className="text-sm text-muted-foreground">({messages.length})</span>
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
      
      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="MessageSquare" size={48} className="mx-auto text-muted-foreground opacity-50 mb-4" />
            <p className="text-muted-foreground">No messages yet</p>
            <p className="text-sm text-muted-foreground mt-1">Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.isYou ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-xs lg:max-w-sm ${msg.isYou ? 'flex-row-reverse' : 'flex-row'} space-x-2`}>
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full overflow-hidden">
                    <Image
                      src={msg.avatar}
                      alt={msg.sender}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Message Content */}
                <div className={`flex flex-col ${msg.isYou ? 'items-end' : 'items-start'}`}>
                  <div className={`px-3 py-2 rounded-lg ${
                    msg.isYou 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted text-foreground'
                  }`}>
                    {!msg.isYou && (
                      <p className="text-xs font-medium mb-1 opacity-80">{msg.sender}</p>
                    )}
                    <p className="text-sm">{msg.content}</p>
                  </div>
                  <span className="text-xs text-muted-foreground mt-1">
                    {formatMessageTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Message Input */}
      <div className="border-t border-border p-4">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <div className="flex-1">
            <Input
              ref={inputRef}
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="border-0 bg-muted focus:bg-background"
            />
          </div>
          <Button
            type="submit"
            variant="default"
            size="sm"
            disabled={!message.trim()}
            iconName="Send"
            iconSize={16}
            className="w-10 h-10 rounded-full"
          />
        </form>
        
        {/* Chat Options */}
        <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
          <div className="flex items-center space-x-3">
            <button className="flex items-center space-x-1 hover:text-foreground transition-colors">
              <Icon name="Paperclip" size={12} />
              <span>Attach</span>
            </button>
            <button className="flex items-center space-x-1 hover:text-foreground transition-colors">
              <Icon name="Smile" size={12} />
              <span>Emoji</span>
            </button>
          </div>
          <span>Press Enter to send</span>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;