import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext'; // Adjust path as needed
import Icon from '../AppIcon';
import Button from './Button';

const Header = ({ className = '' }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userProfile, signOut } = useAuth(); // Get auth functions and user data

  const navigationItems = [
    { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
    { label: 'Schedule Meeting', path: '/schedule-meeting', icon: 'Calendar' },
    { label: 'Recordings', path: '/recordings-library', icon: 'Video' },
    { label: 'Settings', path: '/settings', icon: 'Settings' },
  ];

  const handleNavigation = (path) => {
    navigate(path);
    setIsProfileOpen(false);
  };

  const handleProfileToggle = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const handleLogout = async () => {
    try {
      const result = await signOut();
      if (result.success) {
        navigate('/signin');
      } else {
        console.error('Logout failed:', result.error);
        alert('Logout failed. Please try again.');
      }
    } catch (error) {
      console.error('Logout error:', error);
      alert('An error occurred during logout.');
    } finally {
      setIsProfileOpen(false);
    }
  };

  const isActive = (path) => location?.pathname === path;

  // Get user display name and email
  const getUserDisplayName = () => {
    if (userProfile?.full_name) return userProfile.full_name;
    if (user?.user_metadata?.full_name) return user.user_metadata.full_name;
    if (user?.user_metadata?.name) return user.user_metadata.name;
    if (user?.email) return user.email.split('@')[0];
    return 'User';
  };

  const getUserEmail = () => {
    return user?.email || userProfile?.email || 'No email';
  };

  const getUserInitials = () => {
    const name = getUserDisplayName();
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getUserAvatar = () => {
    if (userProfile?.avatar_url) return userProfile.avatar_url;
    if (user?.user_metadata?.avatar_url) return user.user_metadata.avatar_url;
    if (user?.user_metadata?.picture) return user.user_metadata.picture;
    return null;
  };

  return (
    <header className={`bg-background border-b border-border elevation-1 ${className}`}>
      <div className="flex items-center justify-between h-16 px-6">
        {/* Logo */}
        <div className="flex items-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <Icon name="Video" size={20} color="white" />
            </div>
            <span className="text-xl font-semibold text-foreground">Conference</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-1">
          {navigationItems?.map((item) => (
            <Button
              key={item?.path}
              variant={isActive(item?.path) ? "default" : "ghost"}
              size="sm"
              onClick={() => handleNavigation(item?.path)}
              iconName={item?.icon}
              iconPosition="left"
              iconSize={16}
              className="px-3 py-2"
            >
              {item?.label}
            </Button>
          ))}
        </nav>

        {/* User Profile */}
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleProfileToggle}
            className="flex items-center space-x-2 px-3 py-2"
          >
            {getUserAvatar() ? (
              <img
                src={getUserAvatar()}
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-white">
                  {getUserInitials()}
                </span>
              </div>
            )}
            <span className="hidden sm:block text-sm font-medium text-foreground">
              {getUserDisplayName()}
            </span>
            <Icon 
              name="ChevronDown" 
              size={16} 
              className={`transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} 
            />
          </Button>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-popover border border-border rounded-md elevation-3 z-50">
              <div className="py-2">
                <div className="px-4 py-2 border-b border-border">
                  <p className="text-sm font-medium text-foreground truncate">
                    {getUserDisplayName()}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {getUserEmail()}
                  </p>
                </div>
                <button
                  onClick={() => handleNavigation('/settings')}
                  className="w-full flex items-center px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors duration-200"
                >
                  <Icon name="Settings" size={16} className="mr-3" />
                  Settings
                </button>
                <button
                  onClick={() => handleNavigation('/profile')}
                  className="w-full flex items-center px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors duration-200"
                >
                  <Icon name="User" size={16} className="mr-3" />
                  Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors duration-200"
                >
                  <Icon name="LogOut" size={16} className="mr-3" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => console.log('Mobile menu toggle')}
            iconName="Menu"
            iconSize={20}
          />
        </div>
      </div>

      {/* Mobile Navigation Overlay */}
      <div className="md:hidden border-t border-border bg-surface">
        <nav className="px-4 py-3 space-y-1">
          {navigationItems?.map((item) => (
            <Button
              key={item?.path}
              variant={isActive(item?.path) ? "default" : "ghost"}
              size="sm"
              onClick={() => handleNavigation(item?.path)}
              iconName={item?.icon}
              iconPosition="left"
              iconSize={16}
              fullWidth
              className="justify-start px-3 py-2"
            >
              {item?.label}
            </Button>
          ))}
        </nav>
      </div>

      {/* Backdrop for profile dropdown */}
      {isProfileOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          onClick={() => setIsProfileOpen(false)}
        />
      )}
    </header>
  );
};

export default Header;