# Quick Setup Guide - Credentials for IP: 192.168.1.28

## URLs to Configure

### 1. Google OAuth Console
Go to: https://console.cloud.google.com/apis/credentials

**Authorized JavaScript origins:**
```
http://localhost:8000
http://127.0.0.1:8000
http://192.168.1.28:8000
http://localhost:3000
http://127.0.0.1:3000
http://192.168.1.28:3000
https://jukebox.devnano.me
http://jukebox.devnano.me
```

**Authorized redirect URIs:**
```
http://localhost:8000/accounts/google/login/callback/
http://127.0.0.1:8000/accounts/google/login/callback/
http://192.168.1.28:8000/accounts/google/login/callback/
https://jukebox.devnano.me/accounts/google/login/callback/
http://jukebox.devnano.me/accounts/google/login/callback/
```

### 2. Spotify Developer Dashboard
Go to: https://developer.spotify.com/dashboard

**Redirect URIs:**
```
http://localhost:8000/api/spotify/callback/
http://127.0.0.1:8000/api/spotify/callback/
http://192.168.1.28:8000/api/spotify/callback/
```

### 3. Create Your .env File

Create a file named `.env` in your project root with:

```bash
# Django
SECRET_KEY=django-insecure-h!v4%m#8q2^g7-5t@61$a(=kat*g829t8n4!c@x)hlc26%xb&8
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,192.168.1.28

# Google OAuth (from Google Cloud Console)
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here

# Spotify (from Spotify Developer Dashboard)
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_REDIRECT_URI=http://192.168.1.28:8000/api/spotify/callback/

# YouTube (from Google Cloud Console - same project)
YOUTUBE_API_KEY=your-youtube-api-key

# App URLs
FRONTEND_URL=http://192.168.1.28:3000
BACKEND_URL=http://192.168.1.28:8000
APP_URL=http://192.168.1.28:3000
```

## Where to Get Each Credential:

### Google Client ID & Secret + YouTube API Key
1. Go to https://console.cloud.google.com/
2. Create a new project or select existing
3. Enable APIs:
   - Google+ API (or Google Identity Services)
   - YouTube Data API v3
4. Go to Credentials
5. Create OAuth 2.0 Client ID → Copy client ID and secret
6. Create API Key → Copy for YouTube

### Spotify Client ID & Secret
1. Go to https://developer.spotify.com/dashboard
2. Create an app
3. Copy Client ID and Client Secret from app settings

## Running the Server

After setting up credentials:

```bash
# Activate virtual environment
source venv/bin/activate

# Run migrations
python manage.py migrate

# Create superuser (for Django admin)
python manage.py createsuperuser

# Run server on all network interfaces
python manage.py runserver 0.0.0.0:8000
```

Access from:
- This computer: http://localhost:8000
- Other devices on network: http://192.168.1.28:8000
- QR code URL for users: http://192.168.1.28:3000

## Testing

1. Visit http://192.168.1.28:8000/admin/
2. Login with superuser credentials
3. Go to "Sites" → Change example.com to `192.168.1.28:8000`
4. Go to "Social applications" → Add Google provider with your credentials
5. Test OAuth: http://192.168.1.28:8000/accounts/google/login/

