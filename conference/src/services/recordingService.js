import { supabase } from '../lib/supabase';

class RecordingService {
  // Get all recordings for current user
  async getRecordings() {
    try {
      const { data, error } = await supabase?.from('recordings')?.select(`
          *,
          host:user_profiles!recordings_host_id_fkey(id, full_name, email, avatar_url),
          meeting:meetings(title, scheduled_start)
        `)?.order('recorded_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching recordings:', error)
      return []
    }
  }

  // Get shared recordings (public access)
  async getSharedRecordings() {
    try {
      const { data, error } = await supabase?.from('recordings')?.select(`
          *,
          host:user_profiles!recordings_host_id_fkey(id, full_name, email, avatar_url),
          meeting:meetings(title, scheduled_start)
        `)?.eq('is_shared', true)?.order('recorded_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching shared recordings:', error)
      return []
    }
  }

  // Get recording by ID
  async getRecording(recordingId) {
    try {
      const { data, error } = await supabase?.from('recordings')?.select(`
          *,
          host:user_profiles!recordings_host_id_fkey(id, full_name, email, avatar_url),
          meeting:meetings(title, description, scheduled_start, participants:meeting_participants(count))
        `)?.eq('id', recordingId)?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error fetching recording:', error)
      return null
    }
  }

  // Create new recording
  async createRecording(recordingData) {
    try {
      const { data: user } = await supabase?.auth?.getUser()
      if (!user?.user) throw new Error('Not authenticated')

      const { data, error } = await supabase?.from('recordings')?.insert([{
          ...recordingData,
          host_id: user?.user?.id
        }])?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error creating recording:', error)
      throw error
    }
  }

  // Update recording
  async updateRecording(recordingId, updates) {
    try {
      const { data, error } = await supabase?.from('recordings')?.update(updates)?.eq('id', recordingId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error updating recording:', error)
      throw error
    }
  }

  // Delete recording
  async deleteRecording(recordingId) {
    try {
      const { error } = await supabase?.from('recordings')?.delete()?.eq('id', recordingId)

      if (error) throw error
      return true
    } catch (error) {
      console.log('Error deleting recording:', error)
      throw error
    }
  }

  // Share recording
  async shareRecording(recordingId, shareSettings) {
    try {
      const updates = {
        is_shared: true,
        ...shareSettings
      }

      const { data, error } = await supabase?.from('recordings')?.update(updates)?.eq('id', recordingId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error sharing recording:', error)
      throw error
    }
  }

  // Unshare recording
  async unshareRecording(recordingId) {
    try {
      const { data, error } = await supabase?.from('recordings')?.update({ is_shared: false })?.eq('id', recordingId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error unsharing recording:', error)
      throw error
    }
  }

  // Generate recording download URL (if using Supabase Storage)
  async getDownloadUrl(filePath) {
    try {
      const { data, error } = await supabase?.storage?.from('recordings')?.createSignedUrl(filePath, 3600) // 1 hour expiry

      if (error) throw error
      return data?.signedUrl
    } catch (error) {
      console.log('Error generating download URL:', error)
      return null
    }
  }

  // Search recordings
  async searchRecordings(query, filters = {}) {
    try {
      let queryBuilder = supabase?.from('recordings')?.select(`
          *,
          host:user_profiles!recordings_host_id_fkey(id, full_name, email, avatar_url),
          meeting:meetings(title, scheduled_start)
        `)

      // Text search
      if (query) {
        queryBuilder = queryBuilder?.or(
          `title.ilike.%${query}%,description.ilike.%${query}%`
        )
      }

      // Apply filters
      if (filters?.quality) {
        queryBuilder = queryBuilder?.eq('quality', filters?.quality)
      }

      if (filters?.hasTranscript !== undefined) {
        queryBuilder = queryBuilder?.eq('has_transcript', filters?.hasTranscript)
      }

      if (filters?.isShared !== undefined) {
        queryBuilder = queryBuilder?.eq('is_shared', filters?.isShared)
      }

      if (filters?.startDate) {
        queryBuilder = queryBuilder?.gte('recorded_at', filters?.startDate)
      }

      if (filters?.endDate) {
        queryBuilder = queryBuilder?.lte('recorded_at', filters?.endDate)
      }

      if (filters?.minDuration) {
        queryBuilder = queryBuilder?.gte('duration', filters?.minDuration)
      }

      if (filters?.maxDuration) {
        queryBuilder = queryBuilder?.lte('duration', filters?.maxDuration)
      }

      // Order by recorded date (newest first)
      queryBuilder = queryBuilder?.order('recorded_at', { ascending: false })

      const { data, error } = await queryBuilder

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error searching recordings:', error)
      return []
    }
  }

  // Get storage usage statistics
  async getStorageStats() {
    try {
      const { data, error } = await supabase?.rpc('get_recordings_storage_stats')

      if (error) throw error
      return data || { total_size: 0, total_count: 0, total_duration: 0 }
    } catch (error) {
      console.log('Error fetching storage stats:', error)
      return { total_size: 0, total_count: 0, total_duration: 0 }
    }
  }
}

export default new RecordingService()