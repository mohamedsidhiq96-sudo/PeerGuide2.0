# Deployment Guide for PeerGuide

## Option 1: Deploy to Vercel (Recommended)

Vercel provides excellent hosting for React apps and integrates well with Supabase.

### Prerequisites
- GitHub account
- Supabase project created
- Environment variables configured in Supabase

### Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/peerguide.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to https://vercel.com/new
   - Select your GitHub repository
   - Vercel will auto-detect it's a Vite/React app

3. **Configure Environment Variables**
   In Vercel dashboard > Project > Settings > Environment Variables:
   - `VITE_SUPABASE_URL` - Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` - Your Supabase anon key

4. **Deploy**
   Vercel auto-deploys on push to main branch.

## Option 2: Deploy to Netlify

1. **Import to Netlify**
   - Go to https://app.netlify.com
   - Connect your GitHub repository
   - Set build command: `npm run build`
   - Set publish directory: `dist`

2. **Configure Environment Variables**
   Site Settings > Build & Deploy > Environment > Edit variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

## Option 3: Deploy to Supabase Edge Functions

For full Supabase integration, you can use their edge functions:

1. **Install Supabase CLI**
   ```bash
   npm install -g supabase
   ```

2. **Initialize**
   ```bash
   supabase init
   ```

3. **Create a new edge function for API routes**
   ```bash
   supabase functions new api
   ```

4. **Deploy**
   ```bash
   supabase deploy
   ```

## Setting Up Supabase Database

After deployment, run this SQL in your Supabase dashboard:

```sql
-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

-- Add triggers for profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_user_created
  BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

## Environment Variables

Create a `.env` file locally for development:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

For production, set these in your hosting provider's environment settings.

## Build & Preview Locally

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Domain Configuration

After deployment, you can configure a custom domain:

1. Buy domain (recommended: Namecheap, Google Domains)
2. Add domain in Vercel/Netlify dashboard
3. Configure DNS A record to point to hosting IP
4. Set up SSL (usually automatic with Vercel)

## Analytics & Monitoring

Add analytics to track user engagement:

### Vercel Analytics (Built-in)
- No setup required - enabled automatically

### Plausible Analytics
Add to `index.html`:
```html
<script defer data-domain="yourdomain.com" src="https://plausible.io/js/plausible.js"></script>
```

### Supabase Analytics
Use Supabase's built-in analytics for user behavior tracking.