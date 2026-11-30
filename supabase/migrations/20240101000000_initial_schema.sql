-- PeerGuide Database Schema
-- Run this in Supabase SQL Editor to set up the database

-- Profiles table: User information
CREATE TABLE profiles (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  name TEXT,
  avatar_url TEXT,
  credits INTEGER DEFAULT 0,
  badges TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tickets table: Help requests and resolutions
CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  description TEXT,
  urgency TEXT CHECK (urgency IN ('This week', 'Within 48 hours', 'Today')) DEFAULT 'This week',
  status TEXT CHECK (status IN ('NEEDS_A_HAND', 'CLAIMED', 'RESOLVED')) DEFAULT 'NEEDS_A_HAND',
  creator_id UUID REFERENCES profiles(id),
  creator_name TEXT,
  assigned_to UUID REFERENCES profiles(id),
  assigned_to_name TEXT,
  resolver_id UUID REFERENCES profiles(id),
  credits_offered INTEGER DEFAULT 0,
  credits_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  claimed_at TIMESTAMP WITH TIME ZONE,
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Courses table: Learning resources
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('Web development', 'Data', 'AI / ML', 'Systems', 'Design')) NOT NULL,
  duration TEXT,
  credits INTEGER DEFAULT 0,
  instructor_name TEXT,
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User course completions
CREATE TABLE user_course_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  course_id UUID REFERENCES courses(id) NOT NULL,
  credits_earned INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, course_id)
);

-- Help transactions: Track credits earned/spent
CREATE TABLE help_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID REFERENCES profiles(id),
  to_user_id UUID REFERENCES profiles(id),
  credits INTEGER NOT NULL,
  type TEXT CHECK (type IN ('earned', 'spent')) NOT NULL,
  description TEXT,
  related_ticket_id UUID REFERENCES tickets(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_course_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE help_transactions ENABLE ROW LEVEL SECURITY;

-- Profile policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());

-- Ticket policies
CREATE POLICY "Anyone can view tickets"
  ON tickets FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create tickets"
  ON tickets FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Creators can update their own tickets"
  ON tickets FOR UPDATE
  USING (creator_id = auth.uid());

-- Course policies
CREATE POLICY "Anyone can view courses"
  ON courses FOR SELECT
  USING (true);

-- User course completions policies
CREATE POLICY "Users can view their own completions"
  ON user_course_completions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can create their own completions"
  ON user_course_completions FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Help transactions policies
CREATE POLICY "Users can view their own transactions"
  ON help_transactions FOR SELECT
  USING (from_user_id = auth.uid() OR to_user_id = auth.uid());

-- Create indexes for performance
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_creator ON tickets(creator_id);
CREATE INDEX idx_tickets_assigned ON tickets(assigned_to);
CREATE INDEX idx_profiles_credits ON profiles(credits DESC);