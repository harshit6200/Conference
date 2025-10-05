import { supabase } from '../lib/supabase';

class AuthService {
  async signIn(email, password) {
    try {
      const { data, error } = await supabase?.auth?.signInWithPassword({
        email,
        password
      })
      
      if (error) throw error
      return { success: true, user: data?.user };
    } catch (error) {
      return { success: false, error: error?.message };
    }
  }

  async signUp(email, password, fullName, role = 'participant') {
    try {
      const { data, error } = await supabase?.auth?.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role
          }
        }
      })
      
      if (error) throw error
      return { success: true, user: data?.user, needsVerification: !data?.session };
    } catch (error) {
      return { success: false, error: error?.message };
    }
  }

  async signOut() {
    try {
      const { error } = await supabase?.auth?.signOut()
      if (error) throw error
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message };
    }
  }

  async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabase?.auth?.getUser()
      if (error) throw error
      return user
    } catch (error) {
      console.log('Error getting current user:', error)
      return null
    }
  }

  async getSession() {
    try {
      const { data: { session }, error } = await supabase?.auth?.getSession()
      if (error) throw error
      return session
    } catch (error) {
      console.log('Error getting session:', error)
      return null
    }
  }

  async resetPassword(email) {
    try {
      const { error } = await supabase?.auth?.resetPasswordForEmail(email)
      if (error) throw error
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message };
    }
  }
}

export default new AuthService()