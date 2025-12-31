# Jukebox - Collaborative Music Playlist App

A collaborative jukebox web application where users can queue songs from YouTube (and Spotify) using a token-based system.

## Features

- **Token-based queueing**: Users get replenishing tokens to add songs
- **YouTube integration**: Search and play any YouTube video/music ⭐ (Recommended)
- **Spotify support**: Optional Spotify integration (requires approval)
- **Veto system**: Users can skip songs they don't like (costs extra tokens)
- **QR code joining**: Easy access via QR code scanning
- **Google OAuth**: Secure user authentication
- **Browser-based playback**: Music plays on a central device connected to speakers

## Tech Stack

- **Backend**: Django 4.2 + Django REST Framework
- **Frontend**: React 18 + TypeScript + Material-UI
- **Authentication**: Google OAuth via django-allauth
- **Music APIs**: Spotify Web API, YouTube Data API v3
- **Database**: SQLite (MVP) / PostgreSQL (production)

## 🚀 Quick Start with YouTube

The easiest way to get started is with YouTube (no OAuth complexity, just an API key!):

1. **Get a YouTube API key** - Follow [YOUTUBE_SETUP.md](YOUTUBE_SETUP.md) (takes 5 minutes)
2. **Add to `.env` file**: `YOUTUBE_API_KEY=your_key_here`
3. **Run the app**: Servers are already running!
4. **Visit**: http://jukebox.devnano.me:3000/jukebox
5. **Search YouTube** and start playing music! 🎵

See detailed setup instructions below for Google OAuth and other features.

## Setup Instructions

### Prerequisites

- Python 3.13+
- Node.js 20+ (for frontend)
- Google OAuth credentials ([Setup Guide](GOOGLE_OAUTH_CONFIG.md))
- **YouTube Data API key** ([Setup Guide](YOUTUBE_SETUP.md)) ⭐ **Start here!**
- Spotify Developer credentials (optional) ([Setup Guide](SPOTIFY_SETUP.md))

### Backend Setup

1. Create a virtual environment and activate it:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
# Edit .env with your actual API keys and credentials
```

4. Run database migrations:
```bash
python manage.py migrate
```

5. Create a superuser:
```bash
python manage.py createsuperuser
```

6. Start the development server:
```bash
python manage.py runserver
```

### Frontend Setup

(To be added when React app is created)

## Project Structure

```
jukebox/
├── backend/          # Django settings and configuration
├── jukebox/         # Main Django app (models, views, APIs)
├── frontend/         # React frontend (to be created)
├── manage.py        # Django management script
├── requirements.txt # Python dependencies
└── PROJECT_PLAN.md  # Detailed implementation plan
```

## Development Status

### 🎉 MVP COMPLETE - Ready to Use!

**Phase 1: Django Backend** - ✅ **COMPLETE**
- [x] Full REST API with authentication, queue, playback, and music search
- [x] Token management with replenishing pools
- [x] Spotify & YouTube integration
- [x] Google OAuth authentication
- [x] Complete admin interface

**Phase 2: React Frontend** - ✅ **COMPLETE**
- [x] React + TypeScript + Material-UI
- [x] Google OAuth login flow
- [x] Main jukebox interface with now playing, queue, and search
- [x] Player display page with QR code for easy joining
- [x] Real-time updates via polling (2-second intervals)
- [x] Token balance display with countdown
- [x] Veto functionality

**Phase 3: Setup & Documentation** - ✅ **COMPLETE**
- [x] Comprehensive setup guide ([SETUP.md](SETUP.md))
- [x] Environment configuration templates
- [x] API documentation
- [x] Troubleshooting guide

## Quick Start

See [SETUP.md](SETUP.md) for detailed setup instructions.

```bash
# Backend (Terminal 1)
source venv/bin/activate
python manage.py runserver

# Frontend (Terminal 2)
cd frontend
npm start
```

Then visit:
- **Jukebox Interface**: http://localhost:3000/jukebox
- **Player Display**: http://localhost:3000/player (show QR code to users)

## API Endpoints

The backend provides the following REST API endpoints:

### Authentication
- `POST /api/auth/login/` - Login with credentials
- `POST /api/auth/logout/` - Logout
- `POST /api/auth/google/` - Google OAuth callback
- `GET /api/auth/user/` - Get current user info

### Users
- `GET /api/users/` - List all users
- `GET /api/users/me/` - Get current user details

### Tokens
- `GET /api/tokens/` - Get current user's token balance

### Music Search
- `GET /api/music/search/?q=query&service=spotify|youtube|all` - Search for songs

### Queue Management
- `GET /api/queue/` - Get current queue
- `POST /api/queue/` - Add song to queue (costs 1 token)
- `DELETE /api/queue/{id}/` - Remove own queued song (refunds token)
- `GET /api/queue/current/` - Get currently playing song
- `POST /api/queue/veto/` - Veto/skip current song (costs 2 tokens)
- `POST /api/queue/advance/` - Advance to next song (automatic)

### Playback Control
- `GET /api/playback/` - Get playback state
- `POST /api/playback/update_position/` - Update playback position
- `POST /api/playback/play/` - Start/resume playback (admin only)
- `POST /api/playback/pause/` - Pause playback (admin only)

### Configuration
- `GET /api/config/` - Get app configuration

### Health Check
- `GET /api/health/` - Health check and service status

## License

MIT

