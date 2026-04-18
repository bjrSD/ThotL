// @ts-nocheck
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

export const base44 = {
  auth: {
    me: async () => {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error || !user) throw { status: 401, message: 'Not authenticated' }
      return user
    },
    logout: (redirectUrl) => {
      supabase.auth.signOut()
      if (redirectUrl) window.location.href = redirectUrl
    },
    redirectToLogin: (redirectUrl) => {
      window.location.href = '/login'
    }
  },
  entities: {
    Content: {
      list: async () => {
        const { data } = await supabase.from('contents').select('*').order('created_at', { ascending: false })
        return data || []
      },
      create: async (obj = {}) => supabase.from('contents').insert([obj]),
      update: async (id = "", obj = {}) => supabase.from('contents').update(obj).eq('id', id),
      delete: async (id = "") => supabase.from('contents').delete().eq('id', id)
    }
  }
}
