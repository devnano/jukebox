# Where Credentials/Origins Are Needed - Quick Reference

## Summary: For IP 192.168.1.28

You need to configure credentials and origins in **3 external places** + **1 local file**:

---

## ✅ 1. Google Cloud Console
**URL:** https://console.cloud.google.com/apis/credentials

### What you need:
- **OAuth 2.0 Client ID** (for user authentication via Google)
- **API Key** (for YouTube search)

### Steps:
1. Create/select project
2. Enable APIs:
   - Google+ API (or Google Identity Services)
   - YouTube Data API v3
3. Create OAuth 2.0 Client ID
4. Create API Key

### Origins to configure:
**Authorized JavaScript origins:**
- `http://localhost:8000`
- `http://127.0.0.1:8000`
- `http://192.168.1.28:8000` ← **Your local IP**
- `http://localhost:3000`
- `http://127.0.0.1:3000`
- `http://192.168.1.28:3000` ← **Your local IP**

**Authorized redirect URIs:**
- `http://localhost:8000/accounts/google/login/callback/`
- `http://127.0.0.1:8000/accounts/google/login/callback/`
- `http://192.168.1.28:8000/accounts/google/login/callback/` ← **Your local IP**

---

## ✅ 2. Spotify Developer Dashboard
**URL:** https://developer.spotify.com/dashboard

### What you need:
- **Client ID** (for Spotify music search)
- **Client Secret**

### Steps:
1. Create an app
2. Get Client ID and Secret
3. Add redirect URIs

### Origins to configure:
**Redirect URIs:**
- `http://localhost:8000/api/spotify/callback/`
- `http://127.0.0.1:8000/api/spotify/callback/`
- `http://192.168.1.28:8000/api/spotify/callback/` ← **Your local IP**

---

## ✅ 3. Django Admin Panel (After first run)
**URL:** http://192.168.1.28:8000/admin/

### Steps:
1. Run `python manage.py migrate`
2. Run `python manage.py createsuperuser`
3. Login to admin panel
4. Go to **Sites** → Change `example.com` to `192.168.1.28:8000`
5. Go to **Social applications** → Add new:
   - Provider: Google
   - Name: Google OAuth
   - Client ID: (from Google Console)
   - Secret: (from Google Console)
   - Sites: Select your site

---

## ✅ 4. Local .env File
**Location:** `/Users/nano/devnano/jukebox/.env`

### Create this file with:
```bash
# Django
SECRET_KEY=django-insecure-h!v4%m#8q2^g7-5t@61$a(=kat*g829t8n4!c@x)hlc26%xb&8
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,192.168.1.28

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Spotify
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_REDIRECT_URI=http://192.168.1.28:8000/api/spotify/callback/

# YouTube
YOUTUBE_API_KEY=your-youtube-api-key

# App URLs
FRONTEND_URL=http://192.168.1.28:3000
BACKEND_URL=http://192.168.1.28:8000
APP_URL=http://192.168.1.28:3000
```

---

## What Each Credential Is Used For

| Credential | Used In | Purpose |
|------------|---------|---------|
| `GOOGLE_CLIENT_ID` | Django settings, API endpoints | Google OAuth login |
| `GOOGLE_CLIENT_SECRET` | Django settings | Google OAuth login |
| `SPOTIFY_CLIENT_ID` | Music service API | Search Spotify songs |
| `SPOTIFY_CLIENT_SECRET` | Music service API | Search Spotify songs |
| `YOUTUBE_API_KEY` | Music service API | Search YouTube videos |

---

## Authentication Flow (Where Origins Matter)

```
User Device (http://192.168.1.28:3000)
    ↓
Django Backend (http://192.168.1.28:8000)
    ↓
POST /api/auth/google/  ← Origin check happens here
    ↓
Google OAuth (accounts.google.com)
    ↓ (callback)
http://192.168.1.28:8000/accounts/google/login/callback/
    ↓
Django creates session
    ↓
GET /api/auth/user/  ← Returns logged-in user info
```

**Origins are checked at:**
1. **CORS** - When frontend makes API calls to backend
2. **CSRF** - When frontend sends POST/PUT/DELETE requests
3. **Google OAuth** - When redirecting back from Google
4. **Spotify OAuth** - When redirecting back from Spotify

---

## Quick Test After Setup

```bash
# 1. Start backend
python manage.py runserver 0.0.0.0:8000

# 2. Test OAuth redirect
# Visit: http://192.168.1.28:8000/accounts/google/login/
# Should redirect to Google login

# 3. Test API endpoint (after login)
curl http://192.168.1.28:8000/api/auth/user/

# 4. From phone (on same WiFi)
# Scan QR code pointing to: http://192.168.1.28:3000
```

---

## Troubleshooting Origins

❌ **Error:** `redirect_uri_mismatch`
**Fix:** Check Google Console redirect URIs match exactly (including trailing slash)

❌ **Error:** CORS error in browser console
**Fix:** Check `settings.py` CORS_ALLOWED_ORIGINS includes your IP

❌ **Error:** "Origin not allowed"
**Fix:** Add origin to both Google Console AND settings.py

❌ **Error:** Can't access from phone
**Fix:** Ensure running with `0.0.0.0:8000` and phone on same WiFi

