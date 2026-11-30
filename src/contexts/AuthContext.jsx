import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

// Demo mode: check if we have real Supabase credentials
const isDemoMode = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL.includes('demo') ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.includes('demo');

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (isDemoMode) {
      // Demo mode: simulate logged-in user
      const demoUser = {
        id: 'demo-user-123',
        email: 'student@demo.edu',
        user_metadata: { name: 'Alex Chen' }
      };
      const demoProfile = {
        id: 'demo-user-123',
        name: 'Alex Chen',
        avatar_url: null,
        credits: 124,
        badges: ['Helpful Peer', 'Course Master'],
        created_at: new Date().toISOString()
      };
      setUser(demoUser);
      setProfile(demoProfile);
      setLoading(false);
      return;
    }

    // Real Supabase mode
    const getInitialSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) console.error('Error getting session:', error);
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    if (!userId || isDemoMode) return null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setProfile(data);
      return data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  };

  useEffect(() => {
    if (user?.id && !profile && !isDemoMode) {
      fetchProfile(user.id);
    }
  }, [user?.id]);

  const signUp = async (email, password, name) => {
    if (isDemoMode) {
      const demoUser = {
        id: 'demo-user-123',
        email,
        user_metadata: { name }
      };
      const demoProfile = {
        id: 'demo-user-123',
        name,
        avatar_url: null,
        credits: 0,
        badges: [],
        created_at: new Date().toISOString()
      };
      setUser(demoUser);
      setProfile(demoProfile);
      return { data: { user: demoUser }, error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } }
    });

    if (error) throw error;
    return data;
  };

  const signIn = async (email, password) => {
    if (isDemoMode) {
      const demoUser = {
        id: 'demo-user-123',
        email,
        user_metadata: { name: 'Demo User' }
      };
      const demoProfile = {
        id: 'demo-user-123',
        name: 'Demo User',
        avatar_url: null,
        credits: 124,
        badges: ['Helpful Peer', 'Course Master'],
        created_at: new Date().toISOString()
      };
      setUser(demoUser);
      setProfile(demoProfile);
      return { data: { user: demoUser }, error: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (isDemoMode) {
      setUser(null);
      setProfile(null);
      return { error: null };
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (isDemoMode || !user?.id) return null;
    return await fetchProfile(user.id);
  };

  const value = {
    user,
    session,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    refreshProfile,
    isAuthenticated: !!user,
    isDemoMode
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  return useContext(AuthContext);
};