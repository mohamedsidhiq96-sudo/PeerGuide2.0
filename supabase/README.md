# Supabase Setup for PeerGuide

## Quick Start

1. **Create a Supabase project** at https://supabase.com
2. **Copy your project URL and anon key** from Settings > General
3. **Create a `.env` file** from `.env.example` and fill in your values

## Database Setup

Run the SQL schema from `migrations/20240101000000_initial_schema.sql` in the Supabase SQL Editor.

Or use the Supabase CLI for a full setup:

```bash
# Install Supabase CLI
npm install -g supabase

# Initialize
supabase init

# Start the local development server
supabase start

# Apply migrations
supabase db push
```

## Available Tables

### `profiles`
User profile data with credits and badges.

### `tickets`
Help tickets with status tracking (NEEDS_A_HAND → CLAIMED → RESOLVED).

### `courses`
Learning resources/courses that users can complete for credits.

### `user_course_completions`
Tracks which users have completed which courses.

### `help_transactions`
Credit transfers between users for help received/given.

## Authentication

The app uses Supabase Auth with email/password authentication. You can also enable:
- OAuth providers (Google, GitHub, etc.)
- Magic links
- Phone auth

## API Usage

```javascript
import { supabase } from '../lib/supabase';

// Get current user
const { data: { user } } = supabase.auth.getUser();

// Listen for auth changes
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth event:', event);
});

// Sign in
await supabase.auth.signInWithPassword({ email, password });

// Sign out
await supabase.auth.signOut();
```

## Storage (Optional)

If you need file storage for avatar uploads:

```sql
-- Enable storage
UPDATE storage.buckets SET public = true WHERE name = 'avatars';
```

Then use:
```javascript
const { data } = supabase.storage.from('avatars').upload('path', file);
```