"""
Spotify API integration service.
"""

import spotipy
from spotipy.oauth2 import SpotifyClientCredentials
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


class SpotifyService:
    """Service for interacting with Spotify Web API."""
    
    def __init__(self):
        """Initialize Spotify client."""
        self.client = None
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize Spotify client with credentials."""
        try:
            client_id = settings.SPOTIFY_CLIENT_ID
            client_secret = settings.SPOTIFY_CLIENT_SECRET
            
            if not client_id or not client_secret:
                logger.warning("Spotify credentials not configured")
                return
            
            client_credentials_manager = SpotifyClientCredentials(
                client_id=client_id,
                client_secret=client_secret
            )
            
            self.client = spotipy.Spotify(
                client_credentials_manager=client_credentials_manager
            )
            
            logger.info("Spotify client initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Spotify client: {e}")
            self.client = None
    
    def search(self, query, limit=20):
        """
        Search for tracks on Spotify.
        
        Args:
            query: Search query string
            limit: Maximum number of results (default: 20)
        
        Returns:
            List of track dictionaries with standardized format
        """
        if not self.client:
            logger.error("Spotify client not initialized")
            return []
        
        try:
            results = self.client.search(q=query, type='track', limit=limit)
            tracks = results.get('tracks', {}).get('items', [])
            
            return [self._format_track(track) for track in tracks]
        except Exception as e:
            logger.error(f"Spotify search error: {e}")
            return []
    
    def get_track(self, track_id):
        """
        Get track details by ID.
        
        Args:
            track_id: Spotify track ID or URI
        
        Returns:
            Formatted track dictionary or None
        """
        if not self.client:
            logger.error("Spotify client not initialized")
            return None
        
        try:
            # Extract track ID from URI if needed
            if 'spotify:track:' in track_id:
                track_id = track_id.split(':')[-1]
            elif '/' in track_id:
                track_id = track_id.split('/')[-1]
            
            track = self.client.track(track_id)
            return self._format_track(track)
        except Exception as e:
            logger.error(f"Error getting Spotify track {track_id}: {e}")
            return None
    
    def _format_track(self, track):
        """
        Format Spotify track data to standardized format.
        
        Args:
            track: Spotify track object
        
        Returns:
            Dictionary with standardized track information
        """
        try:
            # Get artist names
            artists = ', '.join([artist['name'] for artist in track.get('artists', [])])
            
            # Get album art (prefer largest image)
            images = track.get('album', {}).get('images', [])
            thumbnail_url = images[0]['url'] if images else None
            
            # Get track URI
            service_id = track.get('uri', '') or f"spotify:track:{track.get('id', '')}"
            
            return {
                'service': 'spotify',
                'service_id': service_id,
                'title': track.get('name', 'Unknown Track'),
                'artist': artists or 'Unknown Artist',
                'duration_ms': track.get('duration_ms', 0),
                'thumbnail_url': thumbnail_url,
                'album': track.get('album', {}).get('name', ''),
            }
        except Exception as e:
            logger.error(f"Error formatting Spotify track: {e}")
            return {
                'service': 'spotify',
                'service_id': '',
                'title': 'Unknown Track',
                'artist': 'Unknown Artist',
                'duration_ms': 0,
                'thumbnail_url': None,
                'album': '',
            }
    
    def is_available(self):
        """Check if Spotify service is available."""
        return self.client is not None


# Singleton instance
_spotify_service = None


def get_spotify_service():
    """Get or create Spotify service singleton."""
    global _spotify_service
    if _spotify_service is None:
        _spotify_service = SpotifyService()
    return _spotify_service

