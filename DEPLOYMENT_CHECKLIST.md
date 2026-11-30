# PeerGuide Deployment Checklist

## ✅ Fixed Issues
- [x] **CSS Syntax Error** - Fixed invalid `@media` + `.dark` selector combination
- [x] **Build Clean** - No more CSS warnings during build
- [x] **Vercel Config** - Added proper `outputDirectory`, `buildCommand`, and caching headers

---

## 🔧 Required Vercel Environment Variables

Go to **Vercel Dashboard → Project → Settings → Environment Variables** and add:

| Variable | Value | Environment |
|----------|-------|-------------|
| `VITE_SUPABASE_URL` | `https://xwewzpjwcaglbdufqswb.supabase.co` | Production, Preview, Development |
| `VITE_SUPABASE_ANON_KEY` | `sb_publishable_ATnK3Q7nRJGsZUbaXhiADg_3tmSvFK3` | Production, Preview, Development |

---

## 🗄️ Supabase Database Setup

Run the migration in **Supabase Dashboard → SQL Editor**:

```sql
-- Copy contents of supabase/migrations/20240101000000_initial_schema.sql
```

### Required Tables:
- `profiles` - User info, credits, badges
- `tickets` - Help requests with status tracking
- `courses` - Learning resources
- `user_course_completions` - User progress
- `help_transactions` - Credit ledger

### Enable RLS & Policies (included in migration)
All tables have Row Level Security enabled with proper policies.

---

## 🔐 Supabase Auth Configuration

**Dashboard → Authentication → Settings:**

1. **Site URL**: `https://your-vercel-app.vercel.app`
2. **Redirect URLs**: 
   - `https://your-vercel-app.vercel.app/**`
   - `http://localhost:5173/**` (for local dev)

3. **Email Auth**: Enable "Enable email confirmations" if desired
4. **Social Providers**: Optional - add GitHub/Google if needed

---

## 🚀 GitHub Actions Workflow (Optional - for CI/CD)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
          
      - name: Deploy to Vercel
        if: github.ref == 'refs/heads/main'
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

Add GitHub Secrets:
- `VERCEL_TOKEN` - from Vercel account settings
- `VERCEL_ORG_ID` - from Vercel project settings
- `VERCEL_PROJECT_ID` - from Vercel project settings
- `VITE_SUPABASE_URL` - your Supabase URL
- `VITE_SUPABASE_ANON_KEY` - your Supabase anon key

---

## 📝 Vercel Project Settings

**Dashboard → Project → Settings:**

1. **Build & Development Settings:**
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

2. **Environment Variables** (see table above)

---

## ✅ Pre-Deploy Verification

Run locally to verify:
```bash
cd peerguide
npm run build    # Should complete without warnings
npm run preview  # Test production build locally
```

---

## 🔍 Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| "Side got cut off" / layout broken | CSS fixed - was invalid media query syntax |
| Supabase connection fails | Check env vars are set in Vercel |
| Auth redirect loop | Add Vercel URL to Supabase redirect URLs |
| Assets 404 on refresh | vercel.json has proper rewrites (fixed) |
| Demo mode stuck | Ensure env vars don't contain "demo" string |

---

## 📋 Quick Deploy Commands

```bash
# Local test
cd C:\Users\acer\Downloads\claude_code\peerguide
npm run build
npm run preview

# Deploy via CLI (if logged in)
vercel --prod

# Or push to GitHub (if GitHub Actions configured)
git add .
git commit -m "Fix deployment config"
git push origin main
```

---

## 🎯 Current Status

- ✅ Build passes cleanly
- ✅ CSS fixed (no more warnings)
- ✅ Vercel config updated
- ⚠️ **Need**: Add Vercel environment variables
- ⚠️ **Need**: Run Supabase migration
- ⚠️ **Need**: Configure Supabase Auth redirect URLs
- ⚠️ **Optional**: Add GitHub Actions for CI/CD