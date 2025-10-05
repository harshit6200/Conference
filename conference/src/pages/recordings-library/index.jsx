import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import RecordingCard from './components/RecordingCard';
import RecordingTable from './components/RecordingTable';
import FilterPanel from './components/FilterPanel';
import VideoPlayer from './components/VideoPlayer';
import ShareModal from './components/ShareModal';
import StorageIndicator from './components/StorageIndicator';

// Import Supabase services
import { useAuth } from '../../contexts/AuthContext';
import recordingService from '../../services/recordingService';

const RecordingsLibrary = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecordings, setSelectedRecordings] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    quality: '',
    duration: '',
    participants: '',
    host: '',
    minSize: '',
    maxSize: '',
    hasTranscript: false,
    isShared: false,
    hasPassword: false
  });
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [selectedRecording, setSelectedRecording] = useState(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareRecording, setShareRecording] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Supabase data state
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const sortOptions = [
    { value: 'date-desc', label: 'Date (Newest First)' },
    { value: 'date-asc', label: 'Date (Oldest First)' },
    { value: 'title-asc', label: 'Title (A-Z)' },
    { value: 'title-desc', label: 'Title (Z-A)' },
    { value: 'duration-desc', label: 'Duration (Longest First)' },
    { value: 'duration-asc', label: 'Duration (Shortest First)' },
    { value: 'size-desc', label: 'File Size (Largest First)' },
    { value: 'size-asc', label: 'File Size (Smallest First)' }
  ];

  // Load recordings data
  useEffect(() => {
    let isMounted = true;
    
    const loadRecordings = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        setError('');
        
        const recordingsData = await recordingService?.getRecordings();
        
        if (isMounted) {
          setRecordings(recordingsData || []);
        }
      } catch (err) {
        if (isMounted) {
          setError('Failed to load recordings. Please refresh the page.');
          console.log('Error loading recordings:', err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadRecordings();
    
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Filter and sort recordings
  const getFilteredAndSortedRecordings = () => {
    let filtered = recordings?.filter(recording => {
      // Search query filter
      if (searchQuery) {
        const query = searchQuery?.toLowerCase();
        const matchesTitle = recording?.title?.toLowerCase()?.includes(query);
        const matchesHost = recording?.host?.full_name?.toLowerCase()?.includes(query);
        const matchesMeetingId = recording?.meeting_room_id?.toLowerCase()?.includes(query);
        if (!matchesTitle && !matchesHost && !matchesMeetingId) return false;
      }

      // Date range filter
      if (filters?.startDate) {
        const startDate = new Date(filters.startDate);
        if (new Date(recording?.recorded_at) < startDate) return false;
      }
      if (filters?.endDate) {
        const endDate = new Date(filters.endDate);
        endDate?.setHours(23, 59, 59, 999);
        if (new Date(recording?.recorded_at) > endDate) return false;
      }

      // Quality filter
      if (filters?.quality && recording?.quality !== filters?.quality) return false;

      // Duration filter
      if (filters?.duration) {
        const duration = recording?.duration / 60; // Convert to minutes
        switch (filters?.duration) {
          case '0-15':
            if (duration >= 15) return false;
            break;
          case '15-30':
            if (duration < 15 || duration >= 30) return false;
            break;
          case '30-60':
            if (duration < 30 || duration >= 60) return false;
            break;
          case '60+':
            if (duration < 60) return false;
            break;
        }
      }

      // Participants filter
      if (filters?.participants) {
        const count = recording?.participant_count;
        switch (filters?.participants) {
          case '1-5':
            if (count < 1 || count > 5) return false;
            break;
          case '6-10':
            if (count < 6 || count > 10) return false;
            break;
          case '11-25':
            if (count < 11 || count > 25) return false;
            break;
          case '25+':
            if (count <= 25) return false;
            break;
        }
      }

      // Host filter
      if (filters?.host) {
        const hostQuery = filters?.host?.toLowerCase();
        if (!recording?.host?.full_name?.toLowerCase()?.includes(hostQuery)) return false;
      }

      // File size filter
      const fileSizeMB = recording?.file_size / (1024 * 1024);
      if (filters?.minSize && fileSizeMB < parseFloat(filters?.minSize)) return false;
      if (filters?.maxSize && fileSizeMB > parseFloat(filters?.maxSize)) return false;

      // Boolean filters
      if (filters?.hasTranscript && !recording?.has_transcript) return false;
      if (filters?.isShared && !recording?.is_shared) return false;
      if (filters?.hasPassword && !recording?.is_password_protected) return false;

      return true;
    });

    // Sort recordings
    filtered?.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortConfig?.key) {
        case 'title':
          aValue = a?.title?.toLowerCase();
          bValue = b?.title?.toLowerCase();
          break;
        case 'date':
          aValue = new Date(a?.recorded_at)?.getTime();
          bValue = new Date(b?.recorded_at)?.getTime();
          break;
        case 'duration':
          aValue = a?.duration;
          bValue = b?.duration;
          break;
        case 'participants':
          aValue = a?.participant_count;
          bValue = b?.participant_count;
          break;
        case 'fileSize':
          aValue = a?.file_size;
          bValue = b?.file_size;
          break;
        default:
          aValue = new Date(a?.recorded_at)?.getTime();
          bValue = new Date(b?.recorded_at)?.getTime();
      }

      if (aValue < bValue) return sortConfig?.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig?.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  };

  const filteredRecordings = getFilteredAndSortedRecordings();

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev?.key === key && prev?.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSortChange = (value) => {
    const [key, direction] = value?.split('-');
    setSortConfig({ key, direction });
  };

  const handlePlay = (recording) => {
    setSelectedRecording(recording);
    setIsPlayerOpen(true);
  };

  const handleDownload = async (recording) => {
    try {
      // Generate download URL if using Supabase Storage
      const downloadUrl = await recordingService?.getDownloadUrl(recording?.file_path);
      if (downloadUrl) {
        window.open(downloadUrl, '_blank');
      } else {
        console.log('Downloading recording:', recording?.title);
        // Fallback for recordings without file paths
      }
    } catch (error) {
      setError('Failed to download recording');
      console.log('Download error:', error);
    }
  };

  const handleShare = (recording) => {
    setShareRecording(recording);
    setIsShareModalOpen(true);
  };

  const handleDelete = async (recording) => {
    if (window.confirm(`Are you sure you want to delete "${recording?.title}"?`)) {
      try {
        await recordingService?.deleteRecording(recording?.id);
        setRecordings(prev => prev?.filter(r => r?.id !== recording?.id));
      } catch (error) {
        setError('Failed to delete recording');
        console.log('Delete error:', error);
      }
    }
  };

  const handleBulkDownload = () => {
    if (selectedRecordings?.length === 0) return;
    console.log('Bulk downloading recordings:', selectedRecordings);
    // In a real app, this would trigger bulk download
  };

  const handleBulkDelete = async () => {
    if (selectedRecordings?.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedRecordings?.length} recording(s)?`)) {
      try {
        await Promise.all(
          selectedRecordings?.map(id => recordingService?.deleteRecording(id))
        );
        setRecordings(prev => prev?.filter(r => !selectedRecordings?.includes(r?.id)));
        setSelectedRecordings([]);
      } catch (error) {
        setError('Failed to delete recordings');
        console.log('Bulk delete error:', error);
      }
    }
  };

  const handleShareComplete = async (recording, settings, link) => {
    try {
      await recordingService?.shareRecording(recording?.id, settings);
      setRecordings(prev => prev?.map(r => 
        r?.id === recording?.id ? { ...r, is_shared: true, ...settings } : r
      ));
      console.log('Recording shared with link:', link);
    } catch (error) {
      setError('Failed to share recording');
      console.log('Share error:', error);
    }
  };

  const handleUpgradeStorage = () => {
    console.log('Redirecting to upgrade page');
    // In a real app, this would navigate to the upgrade page
  };

  const clearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      quality: '',
      duration: '',
      participants: '',
      host: '',
      minSize: '',
      maxSize: '',
      hasTranscript: false,
      isShared: false,
      hasPassword: false
    });
  };

  // Storage data calculation
  const storageData = {
    used: recordings?.reduce((sum, r) => sum + (r?.file_size || 0), 0) || 0,
    total: 10737418240 // 10 GB limit
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Access Recordings Library</h2>
          <p className="text-muted-foreground mb-6">Please sign in to access your recordings</p>
          <div className="space-x-4">
            <Button onClick={() => navigate('/signin')}>Sign In</Button>
            <Button variant="outline" onClick={() => navigate('/signup')}>Sign Up</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar 
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      <main className={`transition-all duration-200 ${isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-72'} pb-16 lg:pb-0`}>
        <div className="p-6">
          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setError('')}
              >
                Dismiss
              </Button>
            </div>
          )}

          {/* Page Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Recordings Library</h1>
                <p className="text-muted-foreground mt-1">
                  Manage and access your meeting recordings
                </p>
              </div>
              <Button
                variant="default"
                onClick={() => navigate('/schedule-meeting')}
                iconName="Plus"
                iconPosition="left"
              >
                Schedule Meeting
              </Button>
            </div>

            {/* Search and Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
              <div className="flex-1 max-w-md">
                <Input
                  type="search"
                  placeholder="Search recordings, hosts, or meeting IDs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e?.target?.value)}
                  className="w-full"
                />
              </div>
              
              <div className="flex items-center space-x-3">
                <Select
                  options={sortOptions}
                  value={`${sortConfig?.key}-${sortConfig?.direction}`}
                  onChange={handleSortChange}
                  className="w-48"
                />
                
                <div className="flex items-center border border-border rounded-md">
                  <Button
                    variant={viewMode === 'table' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('table')}
                    iconName="Table"
                    iconSize={16}
                    className="rounded-r-none border-r border-border"
                  />
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    iconName="Grid3X3"
                    iconSize={16}
                    className="rounded-l-none"
                  />
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
                  iconName="Filter"
                  iconPosition="left"
                  className="lg:hidden"
                >
                  Filters
                </Button>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedRecordings?.length > 0 && (
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">
                    {selectedRecordings?.length} recording(s) selected
                  </span>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleBulkDownload}
                      iconName="Download"
                      iconPosition="left"
                    >
                      Download
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleBulkDelete}
                      iconName="Trash2"
                      iconPosition="left"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <div className="space-y-6">
                <FilterPanel
                  filters={filters}
                  onFilterChange={setFilters}
                  onClearFilters={clearFilters}
                  isOpen={isFilterPanelOpen}
                  onToggle={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
                />
                
                <StorageIndicator
                  usedStorage={storageData?.used}
                  totalStorage={storageData?.total}
                  onUpgrade={handleUpgradeStorage}
                />
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3]?.map(i => (
                    <div key={i} className="animate-pulse">
                      <div className="h-20 bg-muted rounded"></div>
                    </div>
                  ))}
                </div>
              ) : filteredRecordings?.length === 0 ? (
                <div className="bg-card border border-border rounded-lg p-12 text-center">
                  <Icon name="Video" size={48} className="text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No recordings found</h3>
                  <p className="text-muted-foreground mb-6">
                    {searchQuery || Object.values(filters)?.some(v => v && v !== '') 
                      ? "Try adjusting your search or filters" :"Start by scheduling and recording your first meeting"}
                  </p>
                  <Button
                    variant="default"
                    onClick={() => navigate('/schedule-meeting')}
                    iconName="Plus"
                    iconPosition="left"
                  >
                    Schedule Meeting
                  </Button>
                </div>
              ) : (
                <>
                  {viewMode === 'table' ? (
                    <RecordingTable
                      recordings={filteredRecordings?.map(recording => ({
                        id: recording?.id,
                        title: recording?.title,
                        host: recording?.host?.full_name || 'Unknown Host',
                        date: new Date(recording?.recorded_at),
                        duration: recording?.duration,
                        participants: recording?.participant_count,
                        fileSize: recording?.file_size,
                        quality: recording?.quality,
                        thumbnail: recording?.thumbnail_url,
                        videoUrl: recording?.video_url,
                        meetingId: recording?.meeting_room_id || `REC-${recording?.id?.slice(0, 8)}`,
                        description: recording?.description,
                        transcript: recording?.has_transcript,
                        captions: recording?.captions_content || '',
                        isShared: recording?.is_shared,
                        hasPassword: recording?.is_password_protected
                      }))}
                      selectedRecordings={selectedRecordings}
                      onSelectionChange={setSelectedRecordings}
                      onPlay={handlePlay}
                      onDownload={handleDownload}
                      onShare={handleShare}
                      onDelete={handleDelete}
                      onSort={handleSort}
                      sortConfig={sortConfig}
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {filteredRecordings?.map((recording) => (
                        <RecordingCard
                          key={recording?.id}
                          recording={{
                            id: recording?.id,
                            title: recording?.title,
                            host: recording?.host?.full_name || 'Unknown Host',
                            date: new Date(recording?.recorded_at),
                            duration: recording?.duration,
                            participants: recording?.participant_count,
                            fileSize: recording?.file_size,
                            quality: recording?.quality,
                            thumbnail: recording?.thumbnail_url || "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=400&h=225&fit=crop",
                            videoUrl: recording?.video_url,
                            meetingId: recording?.meeting_room_id || `REC-${recording?.id?.slice(0, 8)}`,
                            description: recording?.description,
                            transcript: recording?.has_transcript,
                            captions: recording?.captions_content || '',
                            isShared: recording?.is_shared,
                            hasPassword: recording?.is_password_protected
                          }}
                          onPlay={handlePlay}
                          onDownload={handleDownload}
                          onShare={handleShare}
                          onDelete={handleDelete}
                        />
                      ))}
                    </div>
                  )}

                  {/* Results Summary */}
                  <div className="mt-6 text-center text-sm text-muted-foreground">
                    Showing {filteredRecordings?.length} of {recordings?.length} recordings
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      {/* Video Player Modal */}
      <VideoPlayer
        recording={selectedRecording}
        isOpen={isPlayerOpen}
        onClose={() => {
          setIsPlayerOpen(false);
          setSelectedRecording(null);
        }}
      />
      {/* Share Modal */}
      <ShareModal
        recording={shareRecording}
        isOpen={isShareModalOpen}
        onClose={() => {
          setIsShareModalOpen(false);
          setShareRecording(null);
        }}
        onShare={handleShareComplete}
      />
    </div>
  );
};

export default RecordingsLibrary;