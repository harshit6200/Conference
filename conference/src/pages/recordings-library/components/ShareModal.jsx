import React, { useState } from 'react';

import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const ShareModal = ({ recording, isOpen, onClose, onShare }) => {
  const [shareSettings, setShareSettings] = useState({
    linkExpiration: '7',
    requirePassword: false,
    password: '',
    allowDownload: true,
    requireEmail: false,
    notifyViews: true
  });
  const [shareLink, setShareLink] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const expirationOptions = [
    { value: '1', label: '1 day' },
    { value: '7', label: '7 days' },
    { value: '30', label: '30 days' },
    { value: '90', label: '90 days' },
    { value: 'never', label: 'Never expires' }
  ];

  const handleGenerateLink = async () => {
    setIsGenerating(true);
    
    // Simulate API call
    setTimeout(() => {
      const baseUrl = window.location?.origin;
      const linkId = Math.random()?.toString(36)?.substring(2, 15);
      const generatedLink = `${baseUrl}/shared/${linkId}`;
      setShareLink(generatedLink);
      setIsGenerating(false);
    }, 1000);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard?.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleShare = () => {
    onShare(recording, shareSettings, shareLink);
    onClose();
  };

  const handleSettingChange = (key, value) => {
    setShareSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  if (!isOpen || !recording) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg w-full max-w-md elevation-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Share Recording</h2>
            <p className="text-sm text-muted-foreground mt-1">{recording?.title}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            iconName="X"
            iconSize={20}
          />
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Share Settings */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground">Share Settings</h3>
            
            {/* Link Expiration */}
            <Select
              label="Link Expiration"
              options={expirationOptions}
              value={shareSettings?.linkExpiration}
              onChange={(value) => handleSettingChange('linkExpiration', value)}
            />

            {/* Password Protection */}
            <div className="space-y-2">
              <Checkbox
                label="Require password to view"
                checked={shareSettings?.requirePassword}
                onChange={(e) => handleSettingChange('requirePassword', e?.target?.checked)}
              />
              
              {shareSettings?.requirePassword && (
                <Input
                  type="password"
                  placeholder="Enter password"
                  value={shareSettings?.password}
                  onChange={(e) => handleSettingChange('password', e?.target?.value)}
                  className="ml-6"
                />
              )}
            </div>

            {/* Additional Options */}
            <div className="space-y-2">
              <Checkbox
                label="Allow viewers to download"
                checked={shareSettings?.allowDownload}
                onChange={(e) => handleSettingChange('allowDownload', e?.target?.checked)}
              />
              
              <Checkbox
                label="Require email to access"
                checked={shareSettings?.requireEmail}
                onChange={(e) => handleSettingChange('requireEmail', e?.target?.checked)}
              />
              
              <Checkbox
                label="Notify me when viewed"
                checked={shareSettings?.notifyViews}
                onChange={(e) => handleSettingChange('notifyViews', e?.target?.checked)}
              />
            </div>
          </div>

          {/* Generate Link */}
          {!shareLink ? (
            <Button
              variant="default"
              fullWidth
              loading={isGenerating}
              onClick={handleGenerateLink}
              iconName="Link"
              iconPosition="left"
            >
              Generate Share Link
            </Button>
          ) : (
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">Share Link</label>
              <div className="flex items-center space-x-2">
                <Input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLink}
                  iconName={copied ? "Check" : "Copy"}
                  iconSize={16}
                  className="px-3"
                />
              </div>
              {copied && (
                <p className="text-xs text-success">Link copied to clipboard!</p>
              )}
            </div>
          )}

          {/* Quick Share Options */}
          {shareLink && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">Quick Share</label>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`mailto:?subject=Meeting Recording: ${recording?.title}&body=View the recording: ${shareLink}`)}
                  iconName="Mail"
                  iconPosition="left"
                  iconSize={16}
                >
                  Email
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: `Meeting Recording: ${recording?.title}`,
                        url: shareLink
                      });
                    }
                  }}
                  iconName="Share"
                  iconPosition="left"
                  iconSize={16}
                >
                  Share
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-border">
          <Button
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={handleShare}
            disabled={!shareLink}
            iconName="Share"
            iconPosition="left"
          >
            Share Recording
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;