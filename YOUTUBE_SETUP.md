# YouTube Setup Guide

YouTube is simpler to set up than Spotify - you just need an API key!

## Prerequisites

✅ Google account (you already have one from OAuth setup)  
✅ Access to [Google Cloud Console](https://console.cloud.google.com/)

## Step 1: Enable YouTube Data API v3

1. Go to **[Google Cloud Console](https://console.cloud.google.com/)**
2. Select your project: **jukebox-482917** (or create a new one)
3. In the search bar at the top, search for **"YouTube Data API v3"**
4. Click on **"YouTube Data API v3"**
5. Click **"Enable"** button

## Step 2: Create an API Key

1. In Google Cloud Console, go to **"APIs & Services"** → **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** at the top
3. Select **"API key"**
4. A new API key will be created and shown to you - **copy it!**

## Step 3: (Optional) Restrict Your API Key

For security, you should restrict your API key:

1. Click on the API key you just created to edit it
2. Under **"API restrictions"**:
   - Select **"Restrict key"**
   - Check only **"YouTube Data API v3"**
3. Under **"Application restrictions"** (optional for development):
   - Select **"HTTP referrers (web sites)"**
   - Add your domains:
     ```
     http://localhost:3000/*
     http://localhost:8000/*
     http://jukebox.devnano.me:3000/*
     http://jukebox.devnano.me:8000/*
     http://192.168.1.28:3000/*
     http://192.168.1.28:8000/*
     ```
4. Click **"Save"**

**Note**: For development, you can skip restrictions and apply them later in production.

## Step 4: Add API Key to .env

Edit `/Users/nano/devnano/jukebox/.env` and add your YouTube API key:

```bash
# YouTube API Credentials
YOUTUBE_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with the API key you copied in Step 2.

## Step 5: Restart Backend

```bash
# Stop current backend
pkill -f "python manage.py runserver"

# Start backend
cd /Users/nano/devnano/jukebox
source venv/bin/activate
python manage.py runserver 0.0.0.0:8000 &
```

## Step 6: Verify Setup

Check that YouTube is available:

```bash
curl http://localhost:8000/api/health/
```

You should see:
```json
{
  "status": "healthy",
  "spotify_available": false,
  "youtube_available": true
}
```

## Step 7: Test Search

Try searching for a song:

```bash
curl "http://localhost:8000/api/music/search/?q=never+gonna+give+you+up&service=youtube"
```

You should get back a list of YouTube videos!

## YouTube API Quota

YouTube Data API v3 has a daily quota limit:
- **Default quota**: 10,000 units per day
- **Search operation**: 100 units per request
- **This means**: ~100 searches per day

For a small jukebox, this is plenty! If you need more:
1. Go to **APIs & Services** → **"YouTube Data API v3"**
2. Click **"Quotas"**
3. Request a quota increase (explain your use case)

### Quota Tips:
- Cache search results when possible
- Use video IDs directly when adding to queue (0 quota cost)
- Monitor your usage in Google Cloud Console

## How YouTube Playback Works

Since we can't use YouTube's official player API for commercial/public apps without approval, we use:

1. **YouTube Embedded Player**: Simple iframe embed for playback
2. **Video ID from search**: We get the video ID from search results
3. **Frontend Player**: The Player page (`/player`) embeds the YouTube video

The embedded player is free and doesn't require additional approval!

## Troubleshooting

### "YouTube API key not configured" in health check
- Check that `YOUTUBE_API_KEY` is in your .env file
- Make sure there are no extra spaces when copying the key
- Restart the backend after updating .env

### "quotaExceeded" error
- You've hit your daily quota limit (10,000 units)
- Wait until midnight Pacific Time for quota reset
- Request a quota increase if needed

### "API key not valid"
- Make sure you copied the entire key (no truncation)
- Check that YouTube Data API v3 is enabled
- If you restricted the key, make sure the restriction allows your domain

### Search returns no results
- Try a different search query
- Check that the video is publicly available
- Some videos may be region-restricted

### "The request cannot be completed because you have exceeded your quota"
- You've used up your daily quota
- Consider caching search results
- Request a quota increase from Google

## Quick Command Reference

```bash
# Edit .env file
nano /Users/nano/devnano/jukebox/.env

# Restart backend
cd /Users/nano/devnano/jukebox
source venv/bin/activate
pkill -f "python manage.py runserver"
python manage.py runserver 0.0.0.0:8000 &

# Check if YouTube is working
curl http://localhost:8000/api/health/

# Search for videos
curl "http://localhost:8000/api/music/search/?q=your+search&service=youtube"

# Check your API usage
# Go to: https://console.cloud.google.com/apis/api/youtube.googleapis.com/quotas
```

## Frontend Integration

The YouTube player is integrated in:
- **Search**: Search for YouTube videos in the main jukebox interface
- **Queue**: Add YouTube videos to the queue
- **Player Page**: Embedded YouTube player on `/player` route

### YouTube Player Component

The player uses YouTube's iframe embed:
```
https://www.youtube.com/embed/VIDEO_ID?autoplay=1
```

Features:
- Auto-play when song starts
- Auto-advance when song ends
- Full-screen support
- Standard YouTube player controls

## Testing Your Setup

1. ✅ Go to: http://jukebox.devnano.me:3000/jukebox
2. ✅ Search for a song (make sure "YouTube" service is selected)
3. ✅ Add a song to the queue
4. ✅ Go to: http://jukebox.devnano.me:3000/player
5. ✅ Watch your song play!

## Comparison: YouTube vs Spotify

| Feature | YouTube | Spotify |
|---------|---------|---------|
| Setup Complexity | ⭐ Simple (just API key) | ⭐⭐⭐ Complex (OAuth flow) |
| Approval Required | ❌ No | ✅ Yes (can be slow/denied) |
| Daily Quota | 10,000 units (~100 searches) | No limit |
| Premium Required | ❌ No | ✅ Yes (for playback) |
| Music Library | Huge (all of YouTube) | Large (official music only) |
| Video Support | ✅ Yes | ❌ No |
| Audio Quality | Good (varies) | Excellent |

**For your jukebox**: YouTube is the way to go! 🎵

## Next Steps

After setup is complete:
1. ✅ Search for songs using YouTube
2. ✅ Add songs to the queue  
3. ✅ Use the Player page for playback
4. ✅ Scan QR code to join from mobile devices
5. 🎉 Enjoy your jukebox!

