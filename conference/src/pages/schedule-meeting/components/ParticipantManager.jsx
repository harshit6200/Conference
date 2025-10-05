import React, { useState } from 'react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';

const ParticipantManager = ({ formData, onChange }) => {
  const [newParticipantEmail, setNewParticipantEmail] = useState('');
  const [newParticipantRole, setNewParticipantRole] = useState('attendee');

  const roleOptions = [
    { value: 'host', label: 'Host' },
    { value: 'co-host', label: 'Co-host' },
    { value: 'attendee', label: 'Attendee' },
  ];

  const suggestedContacts = [
    { email: 'sarah.johnson@company.com', name: 'Sarah Johnson' },
    { email: 'mike.chen@company.com', name: 'Mike Chen' },
    { email: 'emily.davis@company.com', name: 'Emily Davis' },
    { email: 'alex.rodriguez@company.com', name: 'Alex Rodriguez' },
    { email: 'lisa.wang@company.com', name: 'Lisa Wang' },
  ];

  const handleAddParticipant = () => {
    if (newParticipantEmail && !formData?.participants?.some(p => p?.email === newParticipantEmail)) {
      const newParticipant = {
        id: Date.now(),
        email: newParticipantEmail,
        role: newParticipantRole,
        status: 'pending'
      };
      
      onChange('participants', [...formData?.participants, newParticipant]);
      setNewParticipantEmail('');
      setNewParticipantRole('attendee');
    }
  };

  const handleRemoveParticipant = (participantId) => {
    onChange('participants', formData?.participants?.filter(p => p?.id !== participantId));
  };

  const handleRoleChange = (participantId, newRole) => {
    onChange('participants', formData?.participants?.map(p => 
      p?.id === participantId ? { ...p, role: newRole } : p
    ));
  };

  const handleSuggestedContactClick = (contact) => {
    setNewParticipantEmail(contact?.email);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 elevation-1">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
        <Icon name="Users" size={20} className="mr-2" />
        Participants
      </h3>
      {/* Add Participant */}
      <div className="space-y-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              label="Email Address"
              type="email"
              placeholder="Enter participant email"
              value={newParticipantEmail}
              onChange={(e) => setNewParticipantEmail(e?.target?.value)}
            />
          </div>
          <div className="sm:w-40">
            <Select
              label="Role"
              options={roleOptions}
              value={newParticipantRole}
              onChange={setNewParticipantRole}
            />
          </div>
          <div className="sm:pt-6">
            <Button
              variant="default"
              onClick={handleAddParticipant}
              iconName="Plus"
              iconPosition="left"
              disabled={!newParticipantEmail}
            >
              Add
            </Button>
          </div>
        </div>

        {/* Suggested Contacts */}
        <div>
          <p className="text-sm font-medium text-foreground mb-2">Suggested Contacts</p>
          <div className="flex flex-wrap gap-2">
            {suggestedContacts?.map((contact, index) => (
              <button
                key={index}
                onClick={() => handleSuggestedContactClick(contact)}
                className="px-3 py-1 text-xs bg-muted hover:bg-secondary text-foreground rounded-full transition-colors duration-200"
              >
                {contact?.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* Participants List */}
      {formData?.participants?.length > 0 && (
        <div>
          <p className="text-sm font-medium text-foreground mb-3">
            Added Participants ({formData?.participants?.length})
          </p>
          <div className="space-y-2">
            {formData?.participants?.map((participant) => (
              <div key={participant?.id} className="flex items-center justify-between p-3 bg-muted rounded-md">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                    <Icon name="User" size={16} color="white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{participant?.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">{participant?.role}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Select
                    options={roleOptions}
                    value={participant?.role}
                    onChange={(value) => handleRoleChange(participant?.id, value)}
                    className="w-24"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveParticipant(participant?.id)}
                    iconName="X"
                    iconSize={16}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ParticipantManager;