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

🚧 **Under Development**

Currently implementing Phase 1: Django Backend Setup

- [x] Project initialization
- [x] Install dependencies
- [ ] Configure Django settings
- [ ] Create database models
- [ ] Implement authentication
- [ ] Build REST API endpoints
- [ ] Music service integration

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the complete implementation roadmap.

## License

MIT

