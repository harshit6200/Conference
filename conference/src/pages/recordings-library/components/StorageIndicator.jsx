import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const StorageIndicator = ({ usedStorage, totalStorage, onUpgrade }) => {
  const usagePercentage = (usedStorage / totalStorage) * 100;
  const remainingStorage = totalStorage - usedStorage;
  
  const formatStorage = (bytes) => {
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes?.[i];
  };

  const getStorageColor = () => {
    if (usagePercentage >= 90) return 'bg-error';
    if (usagePercentage >= 75) return 'bg-warning';
    return 'bg-primary';
  };

  const getStorageTextColor = () => {
    if (usagePercentage >= 90) return 'text-error';
    if (usagePercentage >= 75) return 'text-warning';
    return 'text-primary';
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Icon name="HardDrive" size={20} className="text-muted-foreground" />
          <h3 className="font-medium text-foreground">Storage Usage</h3>
        </div>
        {usagePercentage >= 80 && (
          <Button
            variant="outline"
            size="sm"
            onClick={onUpgrade}
            className="text-xs"
          >
            Upgrade
          </Button>
        )}
      </div>
      {/* Progress Bar */}
      <div className="mb-3">
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${getStorageColor()}`}
            style={{ width: `${Math.min(usagePercentage, 100)}%` }}
          />
        </div>
      </div>
      {/* Storage Details */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Used</span>
          <span className={`font-medium ${getStorageTextColor()}`}>
            {formatStorage(usedStorage)} of {formatStorage(totalStorage)}
          </span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Available</span>
          <span className="text-foreground font-medium">
            {formatStorage(remainingStorage)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Usage</span>
          <span className={`font-medium ${getStorageTextColor()}`}>
            {usagePercentage?.toFixed(1)}%
          </span>
        </div>
      </div>
      {/* Warning Messages */}
      {usagePercentage >= 90 && (
        <div className="mt-4 p-3 bg-error/10 border border-error/20 rounded-md">
          <div className="flex items-start space-x-2">
            <Icon name="AlertTriangle" size={16} className="text-error mt-0.5" />
            <div>
              <p className="text-sm font-medium text-error">Storage Almost Full</p>
              <p className="text-xs text-error/80 mt-1">
                You're running low on storage space. Consider deleting old recordings or upgrading your plan.
              </p>
            </div>
          </div>
        </div>
      )}
      {usagePercentage >= 75 && usagePercentage < 90 && (
        <div className="mt-4 p-3 bg-warning/10 border border-warning/20 rounded-md">
          <div className="flex items-start space-x-2">
            <Icon name="AlertCircle" size={16} className="text-warning mt-0.5" />
            <div>
              <p className="text-sm font-medium text-warning">Storage Warning</p>
              <p className="text-xs text-warning/80 mt-1">
                You've used {usagePercentage?.toFixed(0)}% of your storage. Consider managing your recordings.
              </p>
            </div>
          </div>
        </div>
      )}
      {/* Quick Actions */}
      <div className="mt-4 pt-3 border-t border-border">
        <div className="flex items-center justify-between text-xs">
          <button className="text-muted-foreground hover:text-primary transition-colors duration-200">
            Manage Storage
          </button>
          <button className="text-muted-foreground hover:text-primary transition-colors duration-200">
            View Plans
          </button>
        </div>
      </div>
    </div>
  );
};

export default StorageIndicator;