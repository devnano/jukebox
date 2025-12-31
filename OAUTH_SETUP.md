# OAuth & API Setup Instructions

This guide will help you configure all the required credentials and origins for your Jukebox app.

## 1. Google OAuth Setup (Required)

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Name it "Jukebox" and click "Create"

### Step 2: Enable Required APIs
1. Go to "APIs & Services" → "Library"
2. Search for and enable:
   - **Google+ API** (or Google Identity Services)
   - **YouTube Data API v3** (you'll need this later)

### Step 3: Create OAuth 2.0 Credentials
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client ID"
3. If prompted, configure OAuth consent screen:
   - User Type: External
   - App name: Jukebox
   - User support email: your email
   - Developer contact: your email
   - Scopes: Add `email` and `profile`
   - Test users: Add your Gmail account
4. Application type: **Web application**
5. Name: "Jukebox Web Client"

### Step 4: Configure Authorized Origins
Add these **Authorized JavaScript origins**:
```
http://localhost:8000
http://127.0.0.1:8000
http://192.168.1.28:8000
http://localhost:3000
http://127.0.0.1:3000
http://192.168.1.28:3000
```

### Step 5: Configure Redirect URIs
Add these **Authorized redirect URIs**:
```
http://localhost:8000/accounts/google/login/callback/
http://127.0.0.1:8000/accounts/google/login/callback/
http://192.168.1.28:8000/accounts/google/login/callback/
http://localhost:3000/auth/callback
http://192.168.1.28:3000/auth/callback
```

### Step 6: Get Your Credentials
1. Click "Create"
2. Copy your **Client ID** and **Client Secret**
3. Add them to your `.env` file:
```bash
GOOGLE_CLIENT_ID=123456789-abcdefghijk.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123def456
```

---

## 2. Spotify API Setup (Required)

### Step 1: Create Spotify App
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account (or create one)
3. Click "Create app"
4. Fill in:
   - App name: Jukebox
   - App description: Collaborative music jukebox
   - Redirect URI: `http://192.168.1.28:8000/api/spotify/callback/`
   - Check "Web API"
5. Agree to terms and click "Save"

### Step 2: Get Credentials
1. Click on your app
2. Click "Settings"
3. Copy **Client ID** and **Client Secret**

### Step 3: Add More Redirect URIs
Click "Edit Settings" and add:
```
http://localhost:8000/api/spotify/callback/
http://127.0.0.1:8000/api/spotify/callback/
http://192.168.1.28:8000/api/spotify/callback/
```

### Step 4: Add to .env
```bash
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_REDIRECT_URI=http://192.168.1.28:8000/api/spotify/callback/
```

**Note:** For Spotify Web Playback SDK (actual music playback), the admin user needs Spotify Premium.

---

## 3. YouTube Data API Setup (Required)

### Step 1: Enable YouTube API
1. Go back to [Google Cloud Console](https://console.cloud.google.com/)
2. Same project as Google OAuth
3. Go to "APIs & Services" → "Library"
4. Search for "YouTube Data API v3"
5. Click "Enable"

### Step 2: Create API Key
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "API Key"
3. Copy the API key
4. (Optional) Click "Restrict Key" to limit to YouTube Data API v3

### Step 3: Add to .env
```bash
YOUTUBE_API_KEY=AIzaSyAbc123Def456Ghi789Jkl012Mno345Pqr
```

---

## 4. Complete .env File

Create a `.env` file in your project root with all credentials:

```bash
# Django
SECRET_KEY=django-insecure-h!v4%m#8q2^g7-5t@61$a(=kat*g829t8n4!c@x)hlc26%xb&8
DEBUG=True

# Google OAuth
GOOGLE_CLIENT_ID=123456789-abcdefghijk.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123def456

# Spotify
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_REDIRECT_URI=http://192.168.1.28:8000/api/spotify/callback/

# YouTube
YOUTUBE_API_KEY=AIzaSyAbc123Def456Ghi789Jkl012Mno345Pqr

# App URLs (use your network IP for QR code access)
FRONTEND_URL=http://192.168.1.28:3000
BACKEND_URL=http://192.168.1.28:8000
APP_URL=http://192.168.1.28:3000
```

---

## 5. Testing Your Setup

### Test Google OAuth:
```bash
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```
Visit: `http://192.168.1.28:8000/accounts/google/login/`

### Test from Mobile Device (QR Code):
1. Make sure your phone is on the same WiFi network
2. Generate QR code pointing to: `http://192.168.1.28:3000`
3. Scan with phone camera
4. Should see login page and be able to authenticate

---

## Troubleshooting

### Common Issues:

1. **"redirect_uri_mismatch" error**
   - Check that redirect URIs in Google/Spotify dashboards match exactly
   - Include the trailing slash: `/accounts/google/login/callback/`

2. **CORS errors in browser**
   - Verify `settings.py` has correct origins
   - Check that `corsheaders.middleware.CorsMiddleware` is in MIDDLEWARE

3. **"Origin not allowed" from Google**
   - Add all origins (localhost, 127.0.0.1, and 192.168.1.28) to authorized origins

4. **Can't access from phone**
   - Verify phone is on same WiFi network
   - Check firewall isn't blocking port 8000/3000
   - Make sure you're using `0.0.0.0:8000` when running Django server

5. **YouTube API quota exceeded**
   - YouTube API has daily quotas (10,000 units/day for free tier)
   - Each search costs 100 units = ~100 searches/day
   - Consider caching search results

---

## Next Steps

After setting up credentials:

1. Run migrations: `python manage.py migrate`
2. Create superuser: `python manage.py createsuperuser`
3. Configure Social App in Django admin: `http://192.168.1.28:8000/admin/`
4. Test OAuth flow
5. Start building the React frontend

---

## Security Notes

⚠️ **Important:**
- Never commit `.env` file to git
- Keep your secrets secure
- For production, use proper secret management
- Enable email verification for production (`ACCOUNT_EMAIL_VERIFICATION = 'mandatory'`)
- Use HTTPS in production (update all URLs to https://)
- Rotate API keys regularly

