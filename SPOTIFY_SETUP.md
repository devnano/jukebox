# Spotify Setup Guide

This guide will help you set up Spotify integration for your jukebox app.

## Prerequisites

✅ You need a **Spotify Premium** account for playback features  
✅ You need access to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)

## Step 1: Create a Spotify App

1. Go to **[Spotify Developer Dashboard](https://developer.spotify.com/dashboard)**
2. Log in with your Spotify account
3. Click **"Create app"**
4. Fill in the details:
   - **App name**: `Jukebox` (or any name you prefer)
   - **App description**: `Music jukebox with collaborative playlist`
   - **Redirect URIs**: Add these URLs (one per line):
     ```
     http://localhost:8000/api/spotify/callback/
     http://jukebox.devnano.me:8000/api/spotify/callback/
     http://192.168.1.28:8000/api/spotify/callback/
     ```
   - **Which API/SDKs are you planning to use?**: Check **Web API** and **Web Playback SDK**
5. Accept the Terms of Service
6. Click **"Save"**

## Step 2: Get Your Credentials

1. In your app dashboard, click **"Settings"**
2. Copy your **Client ID** and **Client Secret**
3. Keep these safe - you'll need them in Step 4

## Step 3: Get a Refresh Token

To access Spotify API on behalf of your account, you need a refresh token.

### Option A: Using the Spotify Authorization Code Flow (Recommended)

1. **Create authorization URL** with your Client ID:
   ```
   https://accounts.spotify.com/authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=http://localhost:8000/api/spotify/callback/&scope=user-read-playback-state user-modify-playback-state user-read-currently-playing streaming
   ```

2. **Replace `YOUR_CLIENT_ID`** with your actual Client ID from Step 2

3. **Visit the URL** in your browser - you'll be asked to authorize the app

4. **After authorizing**, you'll be redirected to:
   ```
   http://localhost:8000/api/spotify/callback/?code=AUTHORIZATION_CODE
   ```

5. **Copy the `code`** parameter from the URL (everything after `code=`)

6. **Exchange the code for a refresh token** using curl (replace CLIENT_ID, CLIENT_SECRET, and CODE):
   ```bash
   curl -X POST "https://accounts.spotify.com/api/token" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d "grant_type=authorization_code" \
     -d "code=YOUR_AUTHORIZATION_CODE" \
     -d "redirect_uri=http://localhost:8000/api/spotify/callback/" \
     -d "client_id=YOUR_CLIENT_ID" \
     -d "client_secret=YOUR_CLIENT_SECRET"
   ```

7. **Response** will include a `refresh_token` - save this!
   ```json
   {
     "access_token": "...",
     "token_type": "Bearer",
     "expires_in": 3600,
     "refresh_token": "YOUR_REFRESH_TOKEN",
     "scope": "..."
   }
   ```

### Option B: Using a Helper Script (Easier)

We can create a helper script to get your refresh token automatically:

```bash
cd /Users/nano/devnano/jukebox
source venv/bin/activate
python -c "
import spotipy
from spotipy.oauth2 import SpotifyOAuth

# Replace with your credentials
client_id = 'YOUR_CLIENT_ID'
client_secret = 'YOUR_CLIENT_SECRET'
redirect_uri = 'http://localhost:8000/api/spotify/callback/'

scope = 'user-read-playback-state user-modify-playback-state user-read-currently-playing streaming'

sp_oauth = SpotifyOAuth(
    client_id=client_id,
    client_secret=client_secret,
    redirect_uri=redirect_uri,
    scope=scope
)

# This will open a browser window
auth_url = sp_oauth.get_authorize_url()
print(f'Please visit this URL to authorize: {auth_url}')
print()
response = input('Paste the redirect URL here: ')

# Extract code and get token
code = sp_oauth.parse_response_code(response)
token_info = sp_oauth.get_access_token(code)

print()
print('✅ Your Refresh Token:')
print(token_info['refresh_token'])
"
```

## Step 4: Add Credentials to .env

Add your Spotify credentials to `/Users/nano/devnano/jukebox/.env`:

```bash
# Spotify API Credentials
SPOTIPY_CLIENT_ID=your_client_id_here
SPOTIPY_CLIENT_SECRET=your_client_secret_here
SPOTIFY_REFRESH_TOKEN=your_refresh_token_here
```

## Step 5: Restart Backend

```bash
# Stop current backend
pkill -f "python manage.py runserver"

# Start backend
cd /Users/nano/devnano/jukebox
source venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```

## Step 6: Verify Setup

Check that Spotify is available:

```bash
curl http://localhost:8000/api/health/
```

You should see:
```json
{
  "status": "healthy",
  "spotify_available": true,
  "youtube_available": false
}
```

## Scopes Explained

The app needs these Spotify permissions:
- `user-read-playback-state`: Check what's currently playing
- `user-modify-playback-state`: Control playback (play, pause, skip)
- `user-read-currently-playing`: Get current track info
- `streaming`: Play music through Web Playback SDK

## Troubleshooting

### "Invalid redirect URI"
- Make sure you added the exact redirect URI to your Spotify app settings
- URIs are case-sensitive and must match exactly (including trailing slashes)

### "Invalid client"
- Double-check your Client ID and Client Secret
- Make sure there are no extra spaces when copying

### "Refresh token invalid"
- You may need to generate a new refresh token
- Make sure you included all the required scopes when authorizing

### "Spotify not available" in health check
- Check that all three credentials are in your .env file
- Restart the backend after updating .env
- Check backend logs: `tail -f /tmp/django.log`

## Quick Command Reference

```bash
# Edit .env file
nano /Users/nano/devnano/jukebox/.env

# Restart backend
cd /Users/nano/devnano/jukebox
source venv/bin/activate
pkill -f "python manage.py runserver"
python manage.py runserver 0.0.0.0:8000 &

# Check if Spotify is working
curl http://localhost:8000/api/health/

# Search for a song
curl "http://localhost:8000/api/music/search/?q=bohemian+rhapsody&service=spotify"
```

## Next Steps

After setup is complete:
1. ✅ Search for songs using the Spotify service
2. ✅ Add songs to the queue
3. ✅ Use the Player page for playback with Spotify Web Playback SDK

## Notes

- The refresh token doesn't expire (unless you revoke access)
- Keep your Client Secret safe - don't commit it to public repositories
- For production, use environment variables and secure secret management

