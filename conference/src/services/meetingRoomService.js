import { supabase } from '../lib/supabase';

class MeetingRoomService {
  // Get all meeting rooms for current user
  async getMeetingRooms() {
    try {
      const { data, error } = await supabase?.from('meeting_rooms')?.select(`
          *,
          owner:user_profiles!meeting_rooms_owner_id_fkey(id, full_name, email, avatar_url)
        `)?.order('created_at', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching meeting rooms:', error)
      return []
    }
  }

  // Get meeting room by ID
  async getMeetingRoom(roomId) {
    try {
      const { data, error } = await supabase?.from('meeting_rooms')?.select(`
          *,
          owner:user_profiles!meeting_rooms_owner_id_fkey(id, full_name, email, avatar_url)
        `)?.eq('id', roomId)?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error fetching meeting room:', error)
      return null
    }
  }

  // Get meeting room by room ID (public identifier)
  async getMeetingRoomByRoomId(roomId) {
    try {
      const { data, error } = await supabase?.from('meeting_rooms')?.select(`
          *,
          owner:user_profiles!meeting_rooms_owner_id_fkey(id, full_name, email, avatar_url)
        `)?.eq('room_id', roomId)?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error fetching meeting room by room ID:', error)
      return null
    }
  }

  // Create new meeting room
  async createMeetingRoom(roomData) {
    try {
      const { data: user } = await supabase?.auth?.getUser()
      if (!user?.user) throw new Error('Not authenticated')

      // Generate unique room ID if not provided
      const roomId = roomData?.roomId || this.generateRoomId()

      const { data, error } = await supabase?.from('meeting_rooms')?.insert([{
          ...roomData,
          room_id: roomId,
          owner_id: user?.user?.id,
          password_hash: roomData?.password ? await this.hashPassword(roomData?.password) : null
        }])?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error creating meeting room:', error)
      throw error
    }
  }

  // Update meeting room
  async updateMeetingRoom(roomId, updates) {
    try {
      // Hash password if provided
      if (updates?.password) {
        updates.password_hash = await this.hashPassword(updates?.password)
        delete updates?.password
      }

      const { data, error } = await supabase?.from('meeting_rooms')?.update(updates)?.eq('id', roomId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error updating meeting room:', error)
      throw error
    }
  }

  // Delete meeting room
  async deleteMeetingRoom(roomId) {
    try {
      const { error } = await supabase?.from('meeting_rooms')?.delete()?.eq('id', roomId)

      if (error) throw error
      return true
    } catch (error) {
      console.log('Error deleting meeting room:', error)
      throw error
    }
  }

  // Get room status (current participants, etc.)
  async getRoomStatus(roomId) {
    try {
      // This would typically connect to a real-time service
      // For now, return mock status
      const room = await this.getMeetingRoom(roomId)
      if (!room) return null

      return {
        roomId: room?.room_id,
        isActive: false, // Would be determined by real-time presence
        currentParticipants: 0,
        maxCapacity: room?.max_capacity,
        status: 'available' // 'available', 'active', 'scheduled'
      };
    } catch (error) {
      console.log('Error getting room status:', error)
      return null
    }
  }

  // Join room (would typically handle WebRTC/video logic)
  async joinRoom(roomId, password = null) {
    try {
      const room = await this.getMeetingRoomByRoomId(roomId)
      if (!room) throw new Error('Room not found')

      // Verify password if required
      if (room?.is_password_protected && password) {
        const isValid = await this.verifyPassword(password, room?.password_hash)
        if (!isValid) throw new Error('Invalid password')
      }

      // In a real implementation, this would:
      // 1. Generate access token
      // 2. Initialize WebRTC connection
      // 3. Update presence/status
      
      return {
        success: true,
        room,
        accessToken: 'mock-access-token',
        // Provide a sensible default STUN list for local testing. For production
        // you should return TURN servers (coturn or a cloud provider) from your
        // backend and include credentials.
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun2.l.google.com:19302' }
        ]
      }
    } catch (error) {
      console.log('Error joining room:', error)
      throw error
    }
  }

  // Generate unique room ID
  generateRoomId() {
    return Math.random()?.toString(36)?.substring(2, 8)?.toUpperCase()
      + '-' + Math.random()?.toString(36)?.substring(2, 8)?.toUpperCase()
      + '-' + Math.random()?.toString(36)?.substring(2, 8)?.toUpperCase();
  }

  // Hash password (basic implementation)
  async hashPassword(password) {
    // In production, use proper password hashing library
    return btoa(password) // Base64 encoding for demo
  }

  // Verify password
  async verifyPassword(password, hash) {
    return btoa(password) === hash
  }

  // Get room usage statistics
  async getRoomStats(roomId) {
    try {
      const { data: meetings } = await supabase?.from('meetings')?.select('id, status, actual_start, actual_end, participants:meeting_participants(count)')?.eq('meeting_room_id', roomId)

      const totalMeetings = meetings?.length || 0
      const completedMeetings = meetings?.filter(m => m?.status === 'completed')?.length || 0
      const totalDuration = completedMeetings?.reduce((sum, meeting) => {
        if (meeting?.actual_start && meeting?.actual_end) {
          return sum + (new Date(meeting.actual_end) - new Date(meeting.actual_start))
        }
        return sum
      }, 0) || 0

      return {
        totalMeetings,
        completedMeetings,
        totalDurationHours: Math.round(totalDuration / (1000 * 60 * 60) * 100) / 100,
        averageParticipants: Math.round(
          meetings?.reduce((sum, m) => sum + (m?.participants?.[0]?.count || 0), 0) / meetings?.length || 0
        )
      };
    } catch (error) {
      console.log('Error fetching room stats:', error)
      return {
        totalMeetings: 0,
        completedMeetings: 0,
        totalDurationHours: 0,
        averageParticipants: 0
      }
    }
  }
}

export default new MeetingRoomService()