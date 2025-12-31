# Jukebox - Collaborative Music Playlist App

A collaborative jukebox web application where users can queue songs from Spotify and YouTube using a token-based system.

## Features

- **Token-based queueing**: Users get replenishing tokens to add songs
- **Multi-service support**: Integrate with Spotify and YouTube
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

## Setup Instructions

### Prerequisites

- Python 3.13+
- Node.js 18+ (for frontend)
- Google OAuth credentials
- Spotify Developer credentials
- YouTube Data API key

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

### Phase 1: Django Backend - ✅ **COMPLETE**

- [x] Project initialization and dependency installation
- [x] Configure Django settings (DRF, CORS, allauth, environment variables)
- [x] Create all database models (User, TokenPool, Song, QueueItem, PlaybackState, AppConfig)
- [x] Implement authentication system (Google OAuth via django-allauth)
- [x] Build token management system with replenishing logic
- [x] Integrate Spotify Web API for music search and metadata
- [x] Integrate YouTube Data API v3 for video search and metadata
- [x] Implement queue management service (add, remove, veto)
- [x] Build complete REST API with all endpoints
- [x] Set up Django admin interface for all models

### Phase 2: React Frontend - 🚧 **TODO**

- [ ] Initialize React app with TypeScript and MUI
- [ ] Set up routing and API client
- [ ] Create authentication UI (Google OAuth)
- [ ] Build main jukebox interface (now playing, queue, search)
- [ ] Create playback device page with QR code
- [ ] Implement polling mechanism for updates

### Phase 3: Configuration & Deployment - 🚧 **TODO**

- [ ] Configure static file serving for React build
- [ ] Create setup documentation
- [ ] Environment configuration guide

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the complete implementation roadmap.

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

