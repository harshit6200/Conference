import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext'; // Adjust path as needed
import Icon from '../AppIcon';
import Button from './Button';

const Sidebar = ({ isCollapsed = false, onToggleCollapse, className = '' }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userProfile, signOut } = useAuth(); // Get auth functions and user data

  const navigationItems = [
    { 
      label: 'Dashboard', 
      path: '/dashboard', 
      icon: 'LayoutDashboard',
      description: 'Meeting hub and overview'
    },
    { 
      label: 'Schedule Meeting', 
      path: '/schedule-meeting', 
      icon: 'Calendar',
      description: 'Create new meetings'
    },
    { 
      label: 'Recordings', 
      path: '/recordings-library', 
      icon: 'Video',
      description: 'Meeting recordings library'
    },
    { 
      label: 'Settings', 
      path: '/settings', 
      icon: 'Settings',
      description: 'Application preferences'
    },
  ];

  const handleNavigation = (path) => {
    navigate(path);
    setIsUserMenuOpen(false);
  };

  const handleToggleCollapse = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    }
  };

  const handleUserMenuToggle = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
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
      setIsUserMenuOpen(false);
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
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:flex-col ${className}`}>
        <div className={`flex flex-col bg-card border-r border-border elevation-1 transition-all duration-200 ${
          isCollapsed ? 'w-16' : 'w-72'
        }`}>
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-border">
  {!isCollapsed && (
    <div className="flex items-center space-x-3">
      <div className="w-14 h-14 rounded-md flex items-center justify-center">
        <img src="/favicon.png" alt="Logo" className="w-15 h-15" />
      </div>
      <span className="text-xl font-semibold text-foreground">Conference</span>
    </div>
  )}
  {isCollapsed && (
    <div className="w-8 h-8 rounded-md flex items-center justify-center mx-auto">
      <img src="/favicon.png" alt="Logo" className="w-15 h-15" />
    </div>
  )}
  <Button
    variant="ghost"
    size="sm"
    onClick={handleToggleCollapse}
    iconName={isCollapsed ? "ChevronRight" : "ChevronLeft"}
    iconSize={16}
    className={`${isCollapsed ? 'hidden' : ''}`}
  />
</div>


          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navigationItems?.map((item) => (
              <div key={item?.path} className="relative group">
                <Button
                  variant={isActive(item?.path) ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleNavigation(item?.path)}
                  iconName={item?.icon}
                  iconPosition="left"
                  iconSize={20}
                  fullWidth
                  className={`justify-start px-3 py-3 ${isCollapsed ? 'px-3 justify-center' : ''}`}
                >
                  {!isCollapsed && item?.label}
                </Button>
                
                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-2 px-3 py-2 bg-popover border border-border rounded-md elevation-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
                    <div className="text-sm font-medium text-foreground">{item?.label}</div>
                    <div className="text-xs text-muted-foreground">{item?.description}</div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* User Profile */}
          <div className="border-t border-border p-3">
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleUserMenuToggle}
                fullWidth
                className={`justify-start px-3 py-3 ${isCollapsed ? 'justify-center' : ''}`}
              >
                <div className="flex items-center space-x-3">
                  {getUserAvatar() ? (
                    <img
                      src={getUserAvatar()}
                      alt="Profile"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-semibold text-white">
                        {getUserInitials()}
                      </span>
                    </div>
                  )}
                  {!isCollapsed && (
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {getUserDisplayName()}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {getUserEmail()}
                      </p>
                    </div>
                  )}
                  {!isCollapsed && (
                    <Icon 
                      name={isUserMenuOpen ? "ChevronUp" : "ChevronDown"} 
                      size={16} 
                      className="text-muted-foreground flex-shrink-0" 
                    />
                  )}
                </div>
              </Button>

              {/* User Menu Dropdown */}
              {isUserMenuOpen && (
                <div className={`absolute ${isCollapsed ? 'left-full ml-2' : 'right-0'} bottom-full mb-2 w-48 bg-popover border border-border rounded-md elevation-3 z-50`}>
                  <div className="py-2">
                    {!isCollapsed && (
                      <div className="px-4 py-2 border-b border-border">
                        <p className="text-sm font-medium text-foreground truncate">
                          {getUserDisplayName()}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {getUserEmail()}
                        </p>
                      </div>
                    )}
                    <button
                      onClick={() => handleNavigation('/settings')}
                      className="w-full flex items-center px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors duration-200"
                    >
                      <Icon name="Settings" size={16} className="mr-3" />
                      Settings
                    </button>
                    <button
                      onClick={() => handleNavigation('/settings')}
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
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border elevation-2">
        <nav className="flex items-center justify-around px-2 py-2">
          {navigationItems?.map((item) => (
            <Button
              key={item?.path}
              variant={isActive(item?.path) ? "default" : "ghost"}
              size="sm"
              onClick={() => handleNavigation(item?.path)}
              iconName={item?.icon}
              iconSize={20}
              className="flex-col h-12 w-16 px-1 py-1"
            >
              <span className="text-xs mt-1 leading-none">{item?.label?.split(' ')?.[0]}</span>
            </Button>
          ))}
        </nav>
      </div>

      {/* Backdrop for mobile menu */}
      {isUserMenuOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsUserMenuOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;