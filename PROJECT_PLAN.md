# Jukebox App - MVP Implementation Plan

## Architecture Overview

```mermaid
graph TB
    subgraph client [Client Devices]
        ReactApp[React + MUI Frontend]
    end

    subgraph server [Django Server]
        API[REST API]
        Auth[Google OAuth]
        TokenSystem[Token Manager]
        Queue[Playlist Queue]
        MusicAPI[Music Service APIs]
    end

    subgraph external [External Services]
        Google[Google OAuth]
        Spotify[Spotify Web API]
        YouTube[YouTube Data API]
    end

    subgraph playback [Playback Device]
        Player[Web Playback SDK]
    end

    ReactApp -->|API Calls| API
    ReactApp -->|OAuth Flow| Auth
    Auth -->|Verify| Google
    API --> TokenSystem
    API --> Queue
    API --> MusicAPI
    MusicAPI --> Spotify
    MusicAPI --> YouTube
    Player -->|Controls| API
    API -->|Playback Commands| Player
```

## Skip/Veto Mechanism

The app supports three ways to remove songs from the queue:

```mermaid
flowchart TD
    Start[User wants to remove/skip a song]

    Start --> CheckOwn{Is user the song owner?}

    CheckOwn -->|Yes| CheckPlaying{Is song currently playing?}
    CheckOwn -->|No| CheckAdmin{Is user an admin?}

    CheckPlaying -->|No, still queued| RemoveQueued[Remove from queue]
    RemoveQueued --> Refund[Refund 1 token]

    CheckPlaying -->|Yes, playing| CannotRemove[Cannot remove - must veto instead]
    CannotRemove --> VetoOption[User can veto for 2 tokens]

    CheckAdmin -->|Yes| AdminSkip[Skip immediately]
    AdminSkip --> NoCharge[No token charge]

    CheckAdmin -->|No| VetoCheck{Has 2 tokens?}
    VetoCheck -->|Yes| VetoSkip[Veto/skip current song]
    VetoSkip --> Charge[Charge 2 tokens]
    VetoCheck -->|No| Insufficient[Insufficient tokens]
```

**Summary:**

- **Owner removal**: Free removal + 1 token refund (only for queued songs, not currently playing)
- **User veto**: Any user can immediately skip the currently playing song for 2 tokens
- **Admin control**: Admins can skip any song anytime without token cost

## User Joining Flow

Users can easily join the jukebox session via QR code:

```mermaid
sequenceDiagram
    participant Jukebox as Jukebox Display
    participant User as User Phone
    participant Backend as Django API

    Jukebox->>Jukebox: Generate QR code with session URL
    User->>Jukebox: Scan QR code
    User->>User: Opens jukebox URL in browser
    User->>Backend: Redirected to Google OAuth
    Backend->>User: Login successful, redirect to /jukebox
    User->>Backend: Poll for queue/playback state
    User->>User: Add songs, manage queue
```

**Flow:**

1. Jukebox display shows prominent QR code with app URL
2. User scans QR code with phone camera
3. Opens in browser, shows Google login button
4. After login, immediately lands on functional jukebox interface
5. Token balance automatically visible, ready to queue songs

## Playback Method

**Browser-Based Playback (Option A)**

Music plays directly in the browser of a dedicated playback device:

- **Spotify tracks**: Use Spotify Web Playback SDK (requires Spotify Premium for admin account)
- **YouTube tracks**: Use YouTube embedded player (iframe API)
- **Setup**: One device (laptop/tablet) opens `/player` page, connects to speakers, stays open
- **User devices**: Control queue only, no audio playback

## Tech Stack

**Backend:**

- Django 4.2+ with Django REST Framework
- django-allauth for Google OAuth
- PostgreSQL (or SQLite for local dev)
- Spotify Web API + spotipy library
- YouTube Data API v3 + google-api-python-client

**Frontend:**

- React 18 with TypeScript
- Material-UI (MUI) v5
- React Query for data fetching
- Axios for HTTP requests
- qrcode.react for QR code generation
- Polling mechanism (every 2-3 seconds) for real-time updates

## Database Models

### Core Models

**User Profile** (extends Django User)

- google_id
- email
- display_name
- avatar_url

**TokenPool**

- user (FK to User)
- current_tokens (integer, default based on config)
- max_tokens (integer, configurable, default: 5)
- last_refill_time (datetime)
- Config: refill_rate_minutes (e.g., 20 minutes per token)

**Song**

- service ('spotify' or 'youtube')
- service_id (Spotify URI or YouTube video ID)
- title
- artist
- duration_ms
- thumbnail_url
- added_by (FK to User)
- created_at

**QueueItem**

- song (FK to Song)
- user (FK to User)
- position (integer, auto-managed)
- created_at
- status ('queued', 'playing', 'played', 'skipped')
- skipped_by (FK to User, nullable - tracks who vetoed the song if applicable)

**PlaybackState** (singleton model)

- current_song (FK to QueueItem, nullable)
- playback_position_ms
- is_playing (boolean)
- started_at (datetime, nullable)
- updated_at

**AppConfig** (singleton model)

- spotify_client_id
- spotify_client_secret
- spotify_refresh_token (from admin account)
- youtube_api_key
- max_tokens_per_user
- token_refill_minutes
- queue_cost (integer, default: 1 - tokens to queue a song)
- veto_cost (integer, default: 2 - tokens to veto/skip any song)
- admin_users (ManyToMany to User - users with admin privileges)

## Implementation Steps

### Phase 1: Django Backend Setup

1. **Project initialization**

   - Create Django project structure
   - Configure settings for static React build serving
   - Set up PostgreSQL/SQLite database
   - Install dependencies: DRF, django-allauth, spotipy, google-api-python-client, django-cors-headers

2. **Authentication system**

   - Configure django-allauth with Google OAuth provider
   - Create User Profile model with Google integration
   - Build API endpoints:
     - `POST /api/auth/google/` - Google OAuth callback
     - `GET /api/auth/user/` - Current user info
     - `POST /api/auth/logout/` - Logout

3. **Token management system**

   - Create TokenPool model with replenishing logic
   - Implement token refill background task (Django management command or Celery for production)
   - Build API endpoints:
     - `GET /api/tokens/` - Get user's token balance
     - Token refill triggered on each API call (check last_refill_time)

4. **Music service integration**

   - Set up Spotify Web API client with admin credentials
   - Set up YouTube Data API client
   - Create service layer for:
     - Search tracks (both services)
     - Get track metadata
     - Generate playback URLs
   - Build API endpoints:
     - `GET /api/music/search/?q=query&service=spotify|youtube` - Search songs
     - `GET /api/music/track/{service}/{id}/` - Get track details

5. **Playlist queue system**

   - Create Song and QueueItem models
   - Implement queue position management
   - Implement skip/veto logic:
     - Owner can remove their own queued song (refunds 1 token)
     - Any user can veto/skip the currently playing song (costs 2 tokens, immediate effect)
     - Admin can skip any song without token cost
   - Build API endpoints:
     - `GET /api/queue/` - Get current queue
     - `POST /api/queue/` - Add song to queue (costs 1 token)
     - `DELETE /api/queue/{id}/` - Remove song from queue (owner only, refunds token, only if not playing)
     - `GET /api/queue/current/` - Get currently playing song
     - `POST /api/queue/veto/` - Veto/skip currently playing song (costs 2 tokens for users, free for admins)

6. **Playback state management**

   - Create PlaybackState singleton model
   - Implement playback controller logic:
     - Auto-advance to next song when current ends
     - Track playback position
   - Build API endpoints:
     - `GET /api/playback/state/` - Get current playback state
     - `POST /api/playback/play/` - Start/resume playback (admin only)
     - `POST /api/playback/pause/` - Pause playback (admin only)
     - `POST /api/playback/next/` - Skip to next song (automatic)

### Phase 2: React Frontend

1. **Project setup**

   - Create React app with TypeScript and MUI
   - Set up React Router
   - Configure axios with Django API base URL
   - Set up React Query for data fetching

2. **Authentication UI**

   - Login page with Google OAuth button
   - Protected routes wrapper
   - User profile display in app bar
   - Token balance indicator

3. **Main jukebox interface** - `frontend/src/pages/Jukebox.tsx`

   - **Current playback section**:
     - Large album art/thumbnail
     - Song title and artist
     - Progress bar with current position
     - Service indicator (Spotify/YouTube logo)
     - Veto button (costs 2 tokens, allows any user to skip current song)
     - Added by user display

   - **Queue section**:
     - Scrollable list of queued songs
     - Display: thumbnail, title, artist, added by user
     - Show user's own songs with remove button (refunds token, only if not playing)
     - Position numbers

   - **Search and add section**:
     - Service selector (Spotify/YouTube tabs)
     - Search bar
     - Results list with "Add to queue" button
     - Token cost indicator (1 token to queue)

   - **User info panel**:
     - Token balance with visual indicator
     - Next token refill countdown

4. **Polling mechanism**

   - Set up React Query with 2-second refetch interval for:
     - Playback state
     - Queue list
     - Token balance
   - Visual feedback for updates

5. **Playback device page** - `frontend/src/pages/Player.tsx`

   - Dedicated page for central playback device
   - Full-screen player interface
   - **QR code display** - Shows QR code linking to jukebox interface for easy user joining
   - Session info display (number of connected users, current session)
   - Spotify Web Playback SDK integration
   - YouTube embedded player
   - Auto-advance to next song logic

### Phase 3: Configuration & Deployment Setup

1. **Admin configuration panel**

   - Django admin interface customization
   - AppConfig model for:
     - Spotify credentials
     - YouTube API key
     - Token settings (max tokens, refill rate)
     - Queue/veto costs configuration
     - Admin users designation
   - Initial setup script

2. **Static file serving**

   - Configure Django to serve React build from `frontend/build`
   - Set up URL routing: API on `/api/`, React app on all other routes
   - Build script to compile React and collect static files

3. **Local development setup**

   - Docker Compose configuration (optional but recommended)
   - Environment variables management
   - README with setup instructions

## Key Files to Create

**Backend:**

- `backend/settings.py` - Django settings with DRF, allauth config
- `backend/urls.py` - Main URL routing
- `jukebox/models.py` - All Django models
- `jukebox/serializers.py` - DRF serializers
- `jukebox/views.py` - API views
- `jukebox/services/spotify.py` - Spotify integration
- `jukebox/services/youtube.py` - YouTube integration
- `jukebox/services/tokens.py` - Token management logic
- `jukebox/services/queue.py` - Queue management logic
- `jukebox/management/commands/refill_tokens.py` - Token refill task

**Frontend:**

- `frontend/src/App.tsx` - Main app with routing
- `frontend/src/api/client.ts` - Axios configuration
- `frontend/src/hooks/usePlaybackState.ts` - Playback state hook
- `frontend/src/hooks/useQueue.ts` - Queue management hook
- `frontend/src/hooks/useTokens.ts` - Token balance hook
- `frontend/src/pages/Login.tsx` - Login page
- `frontend/src/pages/Jukebox.tsx` - Main jukebox interface
- `frontend/src/pages/Player.tsx` - Playback device page
- `frontend/src/components/NowPlaying.tsx` - Current song component
- `frontend/src/components/QueueList.tsx` - Queue display
- `frontend/src/components/SearchMusic.tsx` - Search interface
- `frontend/src/components/TokenDisplay.tsx` - Token balance UI
- `frontend/src/components/VetoButton.tsx` - Veto/skip button with token cost display
- `frontend/src/components/JoinQRCode.tsx` - QR code component for user joining

**Configuration:**

- `requirements.txt` - Python dependencies
- `frontend/package.json` - Node dependencies
- `.env.example` - Environment variables template
- `README.md` - Setup and usage instructions

## MVP Scope Notes

**Included:**

- **Easy joining via QR code** - Scan and join instantly from any device
- Google OAuth login
- Token system with replenishing pool (configurable)
- Search and queue songs from Spotify/YouTube (1 token per song)
- View collaborative playlist
- Remove own queued songs before they play (refunds token)
- Veto/skip any currently playing song (costs 2 tokens)
- Admin privileges (skip without cost, full control)
- Central playback on dedicated device (browser-based)
- Token balance and countdown display

**Deferred (post-MVP):**

- WebSocket for true real-time updates
- Advanced gamification features
- Custom jukebox UI themes
- Multi-vote collaborative skipping (alternative to single veto)
- Playlist history and analytics
- User statistics/leaderboards
- Song recommendations
- Mobile app
- Production deployment configuration

## Environment Variables Needed

```
SECRET_KEY=django-secret-key
DEBUG=True
DATABASE_URL=postgresql://user:pass@localhost/jukebox
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
YOUTUBE_API_KEY=your-youtube-api-key
ALLOWED_HOSTS=localhost,127.0.0.1
APP_URL=http://localhost:3000  # or http://192.168.1.x:3000 for local network access
```

## Next Steps

1. Create Django project structure
2. Set up database models
3. Implement authentication
4. Build core API endpoints
5. Create React frontend structure
6. Implement UI components
7. Integrate music services
8. Test end-to-end flow
9. Write setup documentation

