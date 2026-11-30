import { supabase } from '../lib/supabase';
import { TicketStatus, Urgency } from '../types';

const isDemoMode = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL.includes('demo') ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.includes('demo');

const demoTickets = [
  {
    id: '1',
    title: 'Firebase deploy is failing',
    details: 'Getting "permission denied" error when trying to deploy my React app to Firebase Hosting. Works fine locally.',
    urgency: 'Today',
    status: TicketStatus.NEEDS_A_HAND,
    creator_id: 'demo-user-456',
    creator_name: 'Jordan K.',
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    credits_offered: 10
  },
  {
    id: '2',
    title: 'Need a second set of eyes on SQL query',
    details: 'Complex JOIN across 4 tables returning duplicates. Need help optimizing.',
    urgency: 'Within 48 hours',
    status: TicketStatus.CLAIMED,
    creator_id: 'demo-user-789',
    creator_name: 'Sam R.',
    assigned_to: 'demo-user-123',
    assigned_to_name: 'Alex Chen',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    claimed_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    credits_offered: 15
  },
  {
    id: '3',
    title: 'React state issue, finally untangled',
    details: 'useEffect cleanup function was causing double render. Fixed with proper dependency array.',
    urgency: 'This week',
    status: TicketStatus.RESOLVED,
    creator_id: 'demo-user-999',
    creator_name: 'Taylor M.',
    assigned_to: 'demo-user-123',
    assigned_to_name: 'Alex Chen',
    resolver_id: 'demo-user-123',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    claimed_at: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
    resolved_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    credits_offered: 8,
    credits_earned: 8
  }
];

export const ticketService = {
  async fetchTickets() {
    if (isDemoMode) return demoTickets;
    const { data, error } = await supabase
      .from('tickets')
      .select(`
        *,
        assigned_to:profiles(id, name, avatar_url)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async fetchOpenTickets() {
    if (isDemoMode) return demoTickets.filter(t => t.status !== TicketStatus.RESOLVED);
    const { data, error } = await supabase
      .from('tickets')
      .select(`
        *,
        assigned_to:profiles(id, name, avatar_url)
      `)
      .in('status', [TicketStatus.NEEDS_A_HAND, TicketStatus.CLAIMED])
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  async createTicket({ title, details, urgency, userId, userName }) {
    if (isDemoMode) {
      const newTicket = {
        id: String(Date.now()),
        title,
        details,
        urgency,
        status: TicketStatus.NEEDS_A_HAND,
        creator_id: userId,
        creator_name: userName,
        created_at: new Date().toISOString(),
        credits_offered: 0
      };
      demoTickets.unshift(newTicket);
      return newTicket;
    }

    const { data, error } = await supabase
      .from('tickets')
      .insert({
        title,
        details,
        urgency,
        creator_id: userId,
        creator_name: userName,
        status: TicketStatus.NEEDS_A_HAND,
        credits_offered: 0
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async claimTicket(ticketId, userId, userName) {
    if (isDemoMode) {
      const ticket = demoTickets.find(t => t.id === ticketId);
      if (ticket) {
        ticket.status = TicketStatus.CLAIMED;
        ticket.assigned_to = userId;
        ticket.assigned_to_name = userName;
        ticket.claimed_at = new Date().toISOString();
      }
      return ticket;
    }

    const { data, error } = await supabase
      .from('tickets')
      .update({
        status: TicketStatus.CLAIMED,
        assigned_to: userId,
        assigned_to_name: userName,
        claimed_at: new Date().toISOString()
      })
      .eq('id', ticketId)
      .eq('status', TicketStatus.NEEDS_A_HAND)
      .select(`
        *,
        creator:profiles(id, name, avatar_url),
        assigned_to:profiles(id, name, avatar_url)
      `)
      .single();

    if (error) throw error;
    return data;
  },

  async resolveTicket(ticketId, userId) {
    if (isDemoMode) {
      const ticket = demoTickets.find(t => t.id === ticketId);
      if (ticket) {
        ticket.status = TicketStatus.RESOLVED;
        ticket.resolved_at = new Date().toISOString();
        ticket.resolver_id = userId;
        ticket.credits_earned = ticket.credits_offered || 10;
      }
      return ticket;
    }

    const { data, error } = await supabase
      .from('tickets')
      .update({
        status: TicketStatus.RESOLVED,
        resolved_at: new Date().toISOString(),
        resolver_id: userId
      })
      .eq('id', ticketId)
      .eq('assigned_to', userId)
      .select(`
        *,
        assigned_to:profiles(id, name, avatar_url),
        resolver:profiles(id, name, avatar_url)
      `)
      .single();

    if (error) throw error;
    return data;
  },

  async deleteTicket(ticketId, userId) {
    if (isDemoMode) {
      const index = demoTickets.findIndex(t => t.id === ticketId && t.creator_id === userId);
      if (index !== -1) {
        demoTickets.splice(index, 1);
      }
      return true;
    }

    const { error } = await supabase
      .from('tickets')
      .delete()
      .eq('id', ticketId)
      .eq('creator_id', userId);

    if (error) throw error;
    return true;
  }
};