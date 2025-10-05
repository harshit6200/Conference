import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { supabase } from "../../../lib/supabase";
import { uploadProfileImage } from '../../../lib/storage';

const ProfileSettings = () => {
  const [profileData, setProfileData] = useState({
    displayName: "",
    email: "",
    timezone: "UTC",
    language: "en",
    profilePhoto: null
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  const timezoneOptions = [
    { value: "UTC", label: "Coordinated Universal Time (UTC)" },
    { value: "America/New_York", label: "Eastern Time (ET)" },
    { value: "America/Chicago", label: "Central Time (CT)" },
    { value: "America/Denver", label: "Mountain Time (MT)" },
    { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
    { value: "Europe/London", label: "Greenwich Mean Time (GMT)" },
    { value: "Europe/Paris", label: "Central European Time (CET)" },
    { value: "Asia/Tokyo", label: "Japan Standard Time (JST)" },
    { value: "Asia/Mumbai", label: "Indian Standard Time (IST)" },
    { value: "Asia/Shanghai", label: "China Standard Time (CST)" },
    { value: "Australia/Sydney", label: "Australian Eastern Time (AET)" }
  ];

  const languageOptions = [
    { value: "en", label: "English" },
    { value: "es", label: "Spanish" },
    { value: "fr", label: "French" },
    { value: "de", label: "German" },
    { value: "hi", label: "Hindi" },
    { value: "it", label: "Italian" },
    { value: "pt", label: "Portuguese" },
    { value: "ja", label: "Japanese" },
    { value: "ko", label: "Korean" },
    { value: "zh", label: "Chinese" }
  ];

  // Enhanced photo upload handler
  const handlePhotoUpload = async (event) => {
    try {
      const file = event?.target?.files?.[0];
      if (!file || !user) {
        console.log('No file selected or user not authenticated');
        return;
      }

      console.log('Selected file:', {
        name: file.name,
        size: file.size,
        type: file.type,
        userId: user.id
      });

      // Validate file type and size
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (JPEG, PNG, GIF, etc.)');
        return;
      }

      if (file.size > 1 * 1024 * 1024) {
        alert('Image size must be less than 1MB');
        return;
      }

      console.log('Starting upload process...');
      
      // Upload image to Supabase Storage
      const imageUrl = await uploadProfileImage(user.id, file);
      
      console.log('Upload successful! Image URL:', imageUrl);

      // Update profile data with new image URL
      setProfileData(prev => ({
        ...prev,
        profilePhoto: imageUrl
      }));

      // Auto-save the image URL to the database
      const { error } = await supabase
        .from('user_profiles')
        .update({ 
          avatar_url: imageUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        console.error('Database update error:', error);
        alert('Image uploaded but failed to save to profile. Please try saving again.');
      } else {
        console.log('Image URL saved to database successfully!');
        alert('Profile picture updated successfully!');
      }

    } catch (error) {
      console.error('Full error details:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      alert('Error uploading image: ' + (error.message || 'Please check console for details'));
    }
  };

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      
      // Get current authenticated user
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
      
      if (authError) throw authError;
      if (!authUser) throw new Error('No authenticated user');
      
      setUser(authUser);

      // Fetch user profile from database
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (profileError) {
        // If profile doesn't exist, create one
        if (profileError.code === 'PGRST116') {
          await createUserProfile(authUser);
          return;
        }
        throw profileError;
      }

      // Set profile data
      setProfileData({
        displayName: profileData.full_name || authUser.user_metadata?.full_name || '',
        email: profileData.email || authUser.email,
        timezone: profileData.timezone || 'UTC',
        language: 'en',
        profilePhoto: profileData.avatar_url || authUser.user_metadata?.avatar_url
      });

    } catch (error) {
      console.error('Error fetching user profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createUserProfile = async (authUser) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .insert([
          {
            id: authUser.id,
            email: authUser.email,
            full_name: authUser.user_metadata?.full_name || authUser.email.split('@')[0],
            avatar_url: authUser.user_metadata?.avatar_url,
            timezone: 'UTC'
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setProfileData({
        displayName: data.full_name,
        email: data.email,
        timezone: data.timezone,
        language: 'en',
        profilePhoto: data.avatar_url
      });

    } catch (error) {
      console.error('Error creating user profile:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      if (!user) throw new Error('No authenticated user');

      // Update user profile in database
      const { error } = await supabase
        .from('user_profiles')
        .update({
          full_name: profileData.displayName,
          email: profileData.email,
          timezone: profileData.timezone,
          avatar_url: profileData.profilePhoto,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) throw error;

      // Update auth user metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          full_name: profileData.displayName,
          avatar_url: profileData.profilePhoto
        }
      });

      if (authError) throw authError;

      setIsEditing(false);
      console.log('Profile saved successfully');

    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-3 text-foreground">Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Profile Settings</h3>
          <p className="text-sm text-muted-foreground">Manage your personal information and preferences</p>
        </div>
        {!isEditing ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
            iconName="Edit"
            iconPosition="left"
            iconSize={16}
          >
            Edit Profile
          </Button>
        ) : (
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsEditing(false);
                fetchUserProfile(); // Reset changes
              }}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleSave}
              loading={isSaving}
              iconName="Save"
              iconPosition="left"
              iconSize={16}
            >
              Save Changes
            </Button>
          </div>
        )}
      </div>
      <div className="space-y-6">
        {/* Profile Photo */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-muted border-2 border-border">
              {profileData?.profilePhoto ? (
                <Image
                  src={profileData.profilePhoto}
                  alt="Profile photo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <Icon name="User" size={32} className="text-muted-foreground" />
                </div>
              )}
            </div>
            {isEditing && (
              <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors">
                <Icon name="Camera" size={16} color="white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <div>
            <h4 className="font-medium text-foreground">{profileData?.displayName}</h4>
            <p className="text-sm text-muted-foreground">{profileData?.email}</p>
            {isEditing && (
              <p className="text-xs text-muted-foreground mt-1">
                Click the camera icon to upload a new photo (max 5MB)
              </p>
            )}
          </div>
        </div>

        {/* Display Name */}
        <div>
          <Input
            label="Display Name"
            type="text"
            value={profileData?.displayName}
            onChange={(e) => handleInputChange('displayName', e?.target?.value)}
            disabled={!isEditing}
            placeholder="Enter your display name"
            description="This name will be visible to other meeting participants"
          />
        </div>

        {/* Email */}
        <div>
          <Input
            label="Email Address"
            type="email"
            value={profileData?.email}
            onChange={(e) => handleInputChange('email', e?.target?.value)}
            disabled={!isEditing}
            placeholder="Enter your email address"
            description="Used for meeting invitations and notifications"
          />
        </div>

        {/* Timezone */}
        <div>
          <Select
            label="Timezone"
            options={timezoneOptions}
            value={profileData?.timezone}
            onChange={(value) => handleInputChange('timezone', value)}
            disabled={!isEditing}
            searchable
            description="Your timezone affects meeting scheduling and timestamps"
          />
        </div>

        {/* Language */}
        <div>
          <Select
            label="Language"
            options={languageOptions}
            value={profileData?.language}
            onChange={(value) => handleInputChange('language', value)}
            disabled={!isEditing}
            description="Interface language preference"
          />
        </div>                   
      </div>
    </div>
  );
};

export default ProfileSettings;