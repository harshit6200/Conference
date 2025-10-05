import { supabase } from '../lib/supabase';

class MeetingService {
  // Get all meetings for current user
  async getMeetings() {
    try {
      const { data, error } = await supabase?.from('meetings')?.select(`
          *,
          host:user_profiles!meetings_host_id_fkey(id, full_name, email, avatar_url),
          meeting_room:meeting_rooms(name, room_id, type),
          participants:meeting_participants(count)
        `)?.order('scheduled_start', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching meetings:', error)
      return []
    }
  }

  // Get upcoming meetings
  async getUpcomingMeetings() {
    try {
      const { data, error } = await supabase?.from('meetings')?.select(`
          *,
          host:user_profiles!meetings_host_id_fkey(id, full_name, email, avatar_url),
          meeting_room:meeting_rooms(name, room_id, type),
          participants:meeting_participants(count)
        `)?.gte('scheduled_start', new Date()?.toISOString())?.in('status', ['scheduled', 'in_progress'])?.order('scheduled_start', { ascending: true })?.limit(10)

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching upcoming meetings:', error)
      return []
    }
  }

  // Get recent meetings
  async getRecentMeetings() {
    try {
      const { data, error } = await supabase?.from('meetings')?.select(`
          *,
          host:user_profiles!meetings_host_id_fkey(id, full_name, email, avatar_url),
          meeting_room:meeting_rooms(name, room_id, type),
          participants:meeting_participants(count),
          recording:recordings(id, title, duration)
        `)?.eq('status', 'completed')?.order('actual_end', { ascending: false })?.limit(10)

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching recent meetings:', error)
      return []
    }
  }

  // Create new meeting
  async createMeeting(meetingData) {
    try {
      const { data: user } = await supabase?.auth?.getUser()
      if (!user?.user) throw new Error('Not authenticated')

      const { data, error } = await supabase?.from('meetings')?.insert([{
          ...meetingData,
          host_id: user?.user?.id
        }])?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error creating meeting:', error)
      throw error
    }
  }

  // Update meeting
  async updateMeeting(meetingId, updates) {
    try {
      const { data, error } = await supabase?.from('meetings')?.update(updates)?.eq('id', meetingId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error updating meeting:', error)
      throw error
    }
  }

  // Delete meeting
  async deleteMeeting(meetingId) {
    try {
      const { error } = await supabase?.from('meetings')?.delete()?.eq('id', meetingId)

      if (error) throw error
      return true
    } catch (error) {
      console.log('Error deleting meeting:', error)
      throw error
    }
  }

  // Add participants to meeting
  async addParticipants(meetingId, participants) {
    try {
      const participantData = participants?.map(p => ({
        meeting_id: meetingId,
        user_id: p?.userId || null,
        email: p?.email,
        full_name: p?.fullName || p?.name,
        is_host: p?.isHost || false,
        is_moderator: p?.isModerator || false
      }))

      const { data, error } = await supabase?.from('meeting_participants')?.insert(participantData)?.select()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error adding participants:', error)
      throw error
    }
  }

  // Get meeting participants
  async getMeetingParticipants(meetingId) {
    try {
      const { data, error } = await supabase?.from('meeting_participants')?.select(`
          *,
          user:user_profiles(id, full_name, email, avatar_url)
        `)?.eq('meeting_id', meetingId)?.order('created_at', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching participants:', error)
      return []
    }
  }

  // Join meeting (update participant status)
  async joinMeeting(meetingId) {
    try {
      const { data: user } = await supabase?.auth?.getUser()
      if (!user?.user) throw new Error('Not authenticated')

      const { data, error } = await supabase?.from('meeting_participants')?.update({
          status: 'joined',
          joined_at: new Date()?.toISOString()
        })?.eq('meeting_id', meetingId)?.eq('user_id', user?.user?.id)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error joining meeting:', error)
      throw error
    }
  }

  // Leave meeting (update participant status)
  async leaveMeeting(meetingId) {
    try {
      const { data: user } = await supabase?.auth?.getUser()
      if (!user?.user) throw new Error('Not authenticated')

      const { data, error } = await supabase?.from('meeting_participants')?.update({
          status: 'left',
          left_at: new Date()?.toISOString()
        })?.eq('meeting_id', meetingId)?.eq('user_id', user?.user?.id)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error leaving meeting:', error)
      throw error
    }
  }

  // Start meeting (update status)
  async startMeeting(meetingId) {
    try {
      const { data, error } = await supabase?.from('meetings')?.update({
          status: 'in_progress',
          actual_start: new Date()?.toISOString()
        })?.eq('id', meetingId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error starting meeting:', error)
      throw error
    }
  }

  // End meeting (update status)
  async endMeeting(meetingId) {
    try {
      const { data, error } = await supabase?.from('meetings')?.update({
          status: 'completed',
          actual_end: new Date()?.toISOString()
        })?.eq('id', meetingId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error ending meeting:', error)
      throw error
    }
  }
}

export default new MeetingService()