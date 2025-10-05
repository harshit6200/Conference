import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const QuickActionCard = ({ title, description, icon, variant = "default", onClick, disabled = false, badge = null }) => {
  const getCardStyles = () => {
    switch (variant) {
      case "primary":
        return "bg-primary/5 border-primary/20 hover:bg-primary/10";
      case "success":
        return "bg-success/5 border-success/20 hover:bg-success/10";
      case "warning":
        return "bg-warning/5 border-warning/20 hover:bg-warning/10";
      default:
        return "bg-card border-border hover:bg-muted/50";
    }
  };

  const getIconColor = () => {
    switch (variant) {
      case "primary":
        return "var(--color-primary)";
      case "success":
        return "var(--color-success)";
      case "warning":
        return "var(--color-warning)";
      default:
        return "var(--color-foreground)";
    }
  };

  return (
    <div className={`relative p-6 rounded-lg border transition-all duration-200 cursor-pointer elevation-1 hover:elevation-2 ${
      getCardStyles()
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    onClick={disabled ? undefined : onClick}>
      {badge && (
        <div className="absolute top-3 right-3 px-2 py-1 bg-accent text-accent-foreground text-xs font-medium rounded-full">
          {badge}
        </div>
      )}
      
      <div className="flex items-start space-x-4">
        <div className={`p-3 rounded-lg ${
          variant === "primary" ? "bg-primary/10" :
          variant === "success" ? "bg-success/10" :
          variant === "warning"? "bg-warning/10" : "bg-muted"
        }`}>
          <Icon name={icon} size={24} color={getIconColor()} />
        </div>
        
        <div className="flex-1">
          <h3 className="font-semibold text-foreground text-lg mb-2">{title}</h3>
          <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{description}</p>
          
          <Button
            variant={variant === "primary" ? "default" : "outline"}
            size="sm"
            disabled={disabled}
            iconName="ArrowRight"
            iconPosition="right"
            iconSize={16}
            className="mt-2"
          >
            {variant === "primary" ? "Start Now" : "Get Started"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuickActionCard;