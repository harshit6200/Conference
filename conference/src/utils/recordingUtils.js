// Utility functions for handling recordings
export const saveRecordingToDevice = async (blob, meetingName) => {
  try {
    // Check if settings exist
    const settings = JSON.parse(localStorage.getItem('recordingSettings') || '{}');
    
    if (!settings.autoSave) {
      return { success: false, message: 'Auto-save is disabled' };
    }

    // Get saved directory info
    const savedDir = localStorage.getItem('recordingDirectory');
    if (!savedDir) {
      return { success: false, message: 'No save location configured' };
    }

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${meetingName}_${timestamp}.${settings.format || 'mp4'}`;
    
    if ('showDirectoryPicker' in window) {
      // Use File System Access API
      const directoryHandle = await window.showDirectoryPicker();
      const fileHandle = await directoryHandle.getFileHandle(filename, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      
      return { success: true, filename };
    } else {
      // Fallback for browsers without File System Access API
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
      
      return { success: true, filename };
    }
  } catch (error) {
    console.error('Error saving recording:', error);
    return { success: false, error: error.message };
  }
};

export const sendRecordingNotification = (filename, success) => {
  const settings = JSON.parse(localStorage.getItem('recordingSettings') || '{}');
  
  if (settings.notificationOnSave) {
    if (Notification.permission === 'granted') {
      new Notification(success ? 'Recording Saved' : 'Recording Failed', {
        body: success ? 
          `Recording saved as ${filename}` : 
          'Failed to save recording. Please check your settings.',
        icon: '/icon-192.png'
      });
    }
    
    // This would typically connect to your notification service
    console.log('Recording notification triggered:', { filename, success });
  }
};