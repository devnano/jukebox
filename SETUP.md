# Jukebox Setup Guide

Complete guide to set up and run the Jukebox application.

## Prerequisites

- Python 3.13+
- Node.js 18+
- Google OAuth credentials
- Spotify Developer credentials (with Premium account for playback)
- YouTube Data API key

## Step 1: Backend Setup

### 1.1 Create Virtual Environment

```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 1.2 Install Dependencies

```bash
pip install -r requirements.txt
```

### 1.3 Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```
SECRET_KEY=your-django-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret

SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret

YOUTUBE_API_KEY=your-youtube-api-key

APP_URL=http://localhost:3000
```

### 1.4 Run Migrations

```bash
python manage.py migrate
```

### 1.5 Create Superuser

```bash
python manage.py createsuperuser
```

### 1.6 Create App Configuration

```bash
python manage.py shell
```

```python
from jukebox.models import AppConfig
config = AppConfig.get_solo()
config.spotify_client_id = 'your-spotify-client-id'
config.spotify_client_secret = 'your-spotify-client-secret'
config.youtube_api_key = 'your-youtube-api-key'
config.save()
exit()
```

### 1.7 Start Django Server

```bash
python manage.py runserver
```

Backend will be available at: http://localhost:8000

## Step 2: Frontend Setup

Open a new terminal:

### 2.1 Navigate to Frontend Directory

```bash
cd frontend
```

### 2.2 Install Dependencies

```bash
npm install
```

### 2.3 Configure Environment

The `.env` file is already configured to point to `http://localhost:8000/api`.

### 2.4 Start React Development Server

```bash
npm start
```

Frontend will be available at: http://localhost:3000

## Step 3: Google OAuth Setup

### 3.1 Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Application type: "Web application"
6. Authorized redirect URIs:
   - `http://localhost:8000/accounts/google/login/callback/`
   - `http://localhost:3000/accounts/google/login/callback/`

### 3.2 Configure in Django Admin

1. Go to http://localhost:8000/admin/
2. Login with your superuser credentials
3. Navigate to "Sites" → Edit the default site:
   - Domain name: `localhost:3000`
   - Display name: `Jukebox`
4. Navigate to "Social applications" → "Add social application"
   - Provider: Google
   - Name: Google OAuth
   - Client ID: (paste from Google Cloud Console)
   - Secret key: (paste from Google Cloud Console)
   - Sites: Select "Jukebox" and move to "Chosen sites"
   - Save

## Step 4: Music Service Setup

### 4.1 Spotify Setup

1. Go to [Spotify for Developers](https://developer.spotify.com/dashboard)
2. Create an app
3. Add redirect URI: `http://localhost:8000/callback/`
4. Copy Client ID and Client Secret to your `.env` file
5. **Note**: You need a Spotify Premium account for playback features

### 4.2 YouTube Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable YouTube Data API v3
3. Create credentials → API key
4. Copy API key to your `.env` file

## Step 5: Test the Application

### 5.1 Access the Application

1. Open browser to http://localhost:3000
2. Click "Sign in with Google"
3. Authorize the application
4. You should be redirected to the Jukebox interface

### 5.2 Open Player Display

1. Open a second browser window/tab
2. Navigate to http://localhost:3000/player
3. This is the central display - show QR code to users

### 5.3 Test Functionality

1. Search for a song (try searching "bohemian rhapsody")
2. Add it to the queue (costs 1 token)
3. Watch it appear in the queue
4. Check the player display - it should show the song

## Troubleshooting

### Backend Issues

**Database errors**: Run `python manage.py migrate`

**Import errors**: Make sure virtual environment is activated and dependencies are installed

**OAuth not working**: Check Google Cloud Console settings and Django admin configuration

### Frontend Issues

**Cannot connect to backend**: Ensure Django server is running on port 8000

**Build errors**: Delete `node_modules` and run `npm install` again

**CORS errors**: Check CORS_ALLOWED_ORIGINS in backend/settings.py

### Music Service Issues

**Spotify search not working**: 
- Verify Spotify credentials in `.env`
- Check that AppConfig in Django admin has the correct credentials

**YouTube search not working**:
- Verify YouTube API key in `.env`
- Check API key has YouTube Data API v3 enabled
- Check quota limits in Google Cloud Console

## Production Deployment

For production deployment:

1. Set `DEBUG=False` in `.env`
2. Generate a new `SECRET_KEY`
3. Update `ALLOWED_HOSTS` with your domain
4. Set up PostgreSQL database
5. Configure proper OAuth redirect URIs for your domain
6. Build React app: `cd frontend && npm run build`
7. Configure Django to serve static files
8. Set up a proper web server (nginx + gunicorn)
9. Enable HTTPS

See Django and React deployment documentation for detailed instructions.

## Default Configuration

The application comes with default settings:

- **Max tokens per user**: 5
- **Token refill rate**: 1 token every 20 minutes
- **Queue cost**: 1 token per song
- **Veto cost**: 2 tokens to skip current song

These can be changed in Django admin under "App Configuration".

## Need Help?

- Check the [PROJECT_PLAN.md](PROJECT_PLAN.md) for architecture details
- Review API endpoints in [README.md](README.md)
- Check Django logs for backend issues
- Check browser console for frontend issues

