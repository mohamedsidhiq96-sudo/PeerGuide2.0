import { supabase } from '../lib/supabase';
import { ticketService } from './ticketService';

const isDemoMode = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL.includes('demo') ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.includes('demo');

const demoProfile = {
  id: 'demo-user-123',
  name: 'Alex Chen',
  avatar_url: null,
  credits: 124,
  badges: ['Helpful Peer', 'Course Master', 'Early Adopter'],
  created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString()
};

export const profileService = {
  async fetchProfile(userId) {
    if (isDemoMode) return demoProfile;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  },

  async fetchCredits(userId) {
    if (isDemoMode) return { credits: demoProfile.credits, badges: demoProfile.badges };
    const { data, error } = await supabase
      .from('profiles')
      .select('credits, badges')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  },

  async updateProfile(userId, updates) {
    if (isDemoMode) {
      Object.assign(demoProfile, updates);
      return demoProfile;
    }
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async fetchUserTickets(userId) {
    if (isDemoMode) {
      const tickets = await ticketService.fetchTickets();
      return tickets.filter(t =>
        t.creator_id === userId || t.assigned_to === userId
      );
    }
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .or(`creator_id.eq.${userId},assigned_to.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async fetchRecentActivity(userId) {
    if (isDemoMode) {
      const tickets = await ticketService.fetchTickets();
      return tickets
        .filter(t =>
          t.creator_id === userId || t.assigned_to === userId || t.resolver_id === userId
        )
        .slice(0, 10);
    }
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .or(`creator_id.eq.${userId},assigned_to.eq.${userId},resolver_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) throw error;
    return data;
  },

  async incrementCredits(userId, amount) {
    if (isDemoMode) {
      demoProfile.credits += amount;
      return demoProfile.credits;
    }
    const { data, error } = await supabase.rpc('increment_credits', {
      user_id: userId,
      amount: amount
    });

    if (error) throw error;
    return data;
  }
};