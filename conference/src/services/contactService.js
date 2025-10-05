import { supabase } from '../lib/supabase';

class ContactService {
  // Get all contacts for current user
  async getContacts() {
    try {
      const { data, error } = await supabase?.from('contacts')?.select(`
          *,
          contact_user:user_profiles!contacts_contact_user_id_fkey(
            id, full_name, email, avatar_url, phone, timezone
          )
        `)?.order('full_name', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching contacts:', error)
      return []
    }
  }

  // Get starred contacts
  async getStarredContacts() {
    try {
      const { data, error } = await supabase?.from('contacts')?.select(`
          *,
          contact_user:user_profiles!contacts_contact_user_id_fkey(
            id, full_name, email, avatar_url, phone, timezone
          )
        `)?.eq('is_starred', true)?.order('full_name', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error fetching starred contacts:', error)
      return []
    }
  }

  // Add new contact
  async addContact(contactData) {
    try {
      const { data: user } = await supabase?.auth?.getUser()
      if (!user?.user) throw new Error('Not authenticated')

      // First, try to find existing user by email
      const { data: existingUser } = await supabase?.from('user_profiles')?.select('id, full_name, email')?.eq('email', contactData?.email)?.single()

      const { data, error } = await supabase?.from('contacts')?.insert([{
          owner_id: user?.user?.id,
          contact_user_id: existingUser?.id || null,
          email: contactData?.email,
          full_name: contactData?.fullName || contactData?.name || existingUser?.full_name,
          is_starred: contactData?.isStarred || false
        }])?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error adding contact:', error)
      throw error
    }
  }

  // Update contact
  async updateContact(contactId, updates) {
    try {
      const { data, error } = await supabase?.from('contacts')?.update(updates)?.eq('id', contactId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error updating contact:', error)
      throw error
    }
  }

  // Delete contact
  async deleteContact(contactId) {
    try {
      const { error } = await supabase?.from('contacts')?.delete()?.eq('id', contactId)

      if (error) throw error
      return true
    } catch (error) {
      console.log('Error deleting contact:', error)
      throw error
    }
  }

  // Star/unstar contact
  async toggleStarContact(contactId, isStarred) {
    try {
      const { data, error } = await supabase?.from('contacts')?.update({ is_starred: isStarred })?.eq('id', contactId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error toggling star:', error)
      throw error
    }
  }

  // Block/unblock contact
  async toggleBlockContact(contactId, isBlocked) {
    try {
      const { data, error } = await supabase?.from('contacts')?.update({ is_blocked: isBlocked })?.eq('id', contactId)?.select()?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error toggling block:', error)
      throw error
    }
  }

  // Search contacts
  async searchContacts(query) {
    try {
      const { data, error } = await supabase?.from('contacts')?.select(`
          *,
          contact_user:user_profiles!contacts_contact_user_id_fkey(
            id, full_name, email, avatar_url, phone, timezone
          )
        `)?.or(`full_name.ilike.%${query}%,email.ilike.%${query}%`)?.order('full_name', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.log('Error searching contacts:', error)
      return []
    }
  }

  // Get contact by ID
  async getContact(contactId) {
    try {
      const { data, error } = await supabase?.from('contacts')?.select(`
          *,
          contact_user:user_profiles!contacts_contact_user_id_fkey(
            id, full_name, email, avatar_url, phone, timezone
          )
        `)?.eq('id', contactId)?.single()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error fetching contact:', error)
      return null
    }
  }

  // Get online contacts (requires presence/status functionality)
  async getOnlineContacts() {
    try {
      // This would require a presence system - for now, return starred contacts
      return await this.getStarredContacts()
    } catch (error) {
      console.log('Error fetching online contacts:', error)
      return []
    }
  }

  // Import contacts from email/CSV (placeholder)
  async importContacts(contactsList) {
    try {
      const { data: user } = await supabase?.auth?.getUser()
      if (!user?.user) throw new Error('Not authenticated')

      const contactsData = contactsList?.map(contact => ({
        owner_id: user?.user?.id,
        email: contact?.email,
        full_name: contact?.fullName || contact?.name,
        is_starred: false
      }))

      const { data, error } = await supabase?.from('contacts')?.insert(contactsData)?.select()

      if (error) throw error
      return data
    } catch (error) {
      console.log('Error importing contacts:', error)
      throw error
    }
  }
}

export default new ContactService()