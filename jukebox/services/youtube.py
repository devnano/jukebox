"""
YouTube API integration service.
"""

from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from django.conf import settings
import logging
import isodate

logger = logging.getLogger(__name__)


class YouTubeService:
    """Service for interacting with YouTube Data API."""

    def __init__(self):
        """Initialize YouTube API client."""
        self.clients = []  # List of all available clients
        self.current_key_index = 0  # Index of currently active key
        self._initialize_client()

    def _initialize_client(self):
        """Initialize YouTube API clients with all available credentials."""
        try:
            # Initialize primary key
            api_key = settings.YOUTUBE_API_KEY
            if not api_key:
                logger.warning("YouTube API key not configured")
                return

            primary_client = build('youtube', 'v3', developerKey=api_key)
            self.clients.append(primary_client)
            logger.info("YouTube primary client initialized successfully")

            # Initialize secondary key if available
            secondary_key = settings.YOUTUBE_API_KEY_SECONDARY
            if secondary_key:
                secondary_client = build('youtube', 'v3', developerKey=secondary_key)
                self.clients.append(secondary_client)
                logger.info("YouTube secondary client initialized successfully")

            # Initialize tertiary key if available
            tertiary_key = settings.YOUTUBE_API_KEY_TERTIARY
            if tertiary_key:
                tertiary_client = build('youtube', 'v3', developerKey=tertiary_key)
                self.clients.append(tertiary_client)
                logger.info("YouTube tertiary client initialized successfully")

            # Initialize quaternary key if available
            quaternary_key = settings.YOUTUBE_API_KEY_QUATERNARY
            if quaternary_key:
                quaternary_client = build('youtube', 'v3', developerKey=quaternary_key)
                self.clients.append(quaternary_client)
                logger.info("YouTube quaternary client initialized successfully")

            # Initialize quinary key if available
            quinary_key = settings.YOUTUBE_API_KEY_QUINARY
            if quinary_key:
                quinary_client = build('youtube', 'v3', developerKey=quinary_key)
                self.clients.append(quinary_client)
                logger.info("YouTube quinary client initialized successfully")

            logger.info(f"Total YouTube API keys available: {len(self.clients)}")
        except Exception as e:
            logger.error(f"Failed to initialize YouTube client: {e}")
            self.clients = []

    def _get_active_client(self):
        """Get the currently active YouTube client."""
        if not self.clients:
            return None
        return self.clients[self.current_key_index]

    def _switch_to_next_key(self):
        """Switch to the next available API key."""
        if self.current_key_index < len(self.clients) - 1:
            self.current_key_index += 1
            key_names = ['primary', 'secondary', 'tertiary', 'quaternary', 'quinary']
            key_name = key_names[self.current_key_index] if self.current_key_index < len(key_names) else f'key #{self.current_key_index + 1}'
            logger.warning(f"Switched to {key_name} YouTube API key")
            return True
        return False

    def _handle_quota_error(self):
        """Handle quota exceeded error by switching to next available key."""
        if self._switch_to_next_key():
            key_names = ['primary', 'secondary', 'tertiary', 'quaternary', 'quinary']
            current_key_name = key_names[self.current_key_index] if self.current_key_index < len(key_names) else f'key #{self.current_key_index + 1}'
            logger.warning(f"YouTube API quota exceeded, switched to {current_key_name} key")
            return True
        else:
            logger.error("YouTube API quota exceeded on all available keys")
            return False

    def search(self, query, limit=20):
        """
        Search for videos on YouTube.

        Args:
            query: Search query string
            limit: Maximum number of results (default: 20)

        Returns:
            List of video dictionaries with standardized format
        """
        client = self._get_active_client()
        if not client:
            logger.error("YouTube client not initialized")
            return []

        try:
            # Search for videos
            search_response = client.search().list(
                q=query,
                part='id,snippet',
                maxResults=limit,
                type='video',
                videoCategoryId='10'  # Music category
            ).execute()

            # Extract video IDs, safely handling different response structures
            video_ids = []
            for item in search_response.get('items', []):
                try:
                    # Handle different ID structures
                    if isinstance(item.get('id'), dict):
                        video_id = item['id'].get('videoId')
                    else:
                        video_id = item.get('id')

                    if video_id:
                        video_ids.append(video_id)
                except (KeyError, TypeError) as e:
                    logger.warning(f"Skipping malformed search result item: {e}")
                    continue

            if not video_ids:
                logger.warning("No valid video IDs found in search results")
                return []

            # Get video details including duration
            videos_response = client.videos().list(
                id=','.join(video_ids),
                part='contentDetails,snippet'
            ).execute()

            return [self._format_video(video) for video in videos_response.get('items', [])]
        except HttpError as e:
            # Check if it's a quota error
            if 'quotaExceeded' in str(e) or e.resp.status == 403:
                logger.warning(f"YouTube API quota error: {e}")
                # Try to switch to secondary key and retry
                if self._handle_quota_error():
                    logger.info("Retrying search with secondary key...")
                    return self.search(query, limit)  # Retry with secondary key
            logger.error(f"YouTube API error: {e}")
            return []
        except Exception as e:
            logger.error(f"YouTube search error: {e}")
            return []

    def get_video(self, video_id):
        """
        Get video details by ID.

        Args:
            video_id: YouTube video ID

        Returns:
            Formatted video dictionary or None
        """
        client = self._get_active_client()
        if not client:
            logger.error("YouTube client not initialized")
            return None

        try:
            # Extract video ID from URL if needed
            if 'youtube.com' in video_id or 'youtu.be' in video_id:
                video_id = self._extract_video_id(video_id)

            response = client.videos().list(
                id=video_id,
                part='contentDetails,snippet'
            ).execute()

            items = response.get('items', [])
            if items:
                return self._format_video(items[0])
            return None
        except HttpError as e:
            # Check if it's a quota error
            if 'quotaExceeded' in str(e) or e.resp.status == 403:
                logger.warning(f"YouTube API quota error: {e}")
                # Try to switch to secondary key and retry
                if self._handle_quota_error():
                    logger.info("Retrying get_video with secondary key...")
                    return self.get_video(video_id)  # Retry with secondary key
            logger.error(f"Error getting YouTube video {video_id}: {e}")
            return None
        except Exception as e:
            logger.error(f"Error getting YouTube video {video_id}: {e}")
            return None

    def _format_video(self, video):
        """
        Format YouTube video data to standardized format.

        Args:
            video: YouTube video object

        Returns:
            Dictionary with standardized video information
        """
        try:
            snippet = video.get('snippet', {})
            content_details = video.get('contentDetails', {})

            # Parse ISO 8601 duration to milliseconds
            duration_iso = content_details.get('duration', 'PT0S')
            duration_seconds = int(isodate.parse_duration(duration_iso).total_seconds())
            duration_ms = duration_seconds * 1000

            # Get thumbnail (prefer high quality)
            thumbnails = snippet.get('thumbnails', {})
            thumbnail_url = (
                thumbnails.get('high', {}).get('url') or
                thumbnails.get('medium', {}).get('url') or
                thumbnails.get('default', {}).get('url')
            )

            # Get channel name as artist
            artist = snippet.get('channelTitle', 'Unknown Channel')

            return {
                'service': 'youtube',
                'service_id': video.get('id', ''),
                'title': snippet.get('title', 'Unknown Video'),
                'artist': artist,
                'duration_ms': duration_ms,
                'thumbnail_url': thumbnail_url,
                'album': '',  # YouTube doesn't have albums
            }
        except Exception as e:
            logger.error(f"Error formatting YouTube video: {e}")
            return {
                'service': 'youtube',
                'service_id': '',
                'title': 'Unknown Video',
                'artist': 'Unknown Channel',
                'duration_ms': 0,
                'thumbnail_url': None,
                'album': '',
            }

    def _extract_video_id(self, url):
        """
        Extract video ID from YouTube URL.

        Args:
            url: YouTube URL

        Returns:
            Video ID string
        """
        # Handle various YouTube URL formats
        if 'youtu.be/' in url:
            return url.split('youtu.be/')[-1].split('?')[0]
        elif 'youtube.com/watch?v=' in url:
            return url.split('v=')[1].split('&')[0]
        elif 'youtube.com/embed/' in url:
            return url.split('embed/')[-1].split('?')[0]
        return url

    def is_available(self):
        """Check if YouTube service is available."""
        return len(self.clients) > 0

    def get_current_key_info(self):
        """Get information about the currently active key."""
        if not self.clients:
            return {'available': False, 'total_keys': 0, 'current_key': None}

        key_names = ['primary', 'secondary', 'tertiary', 'quaternary', 'quinary']
        current_key_name = key_names[self.current_key_index] if self.current_key_index < len(key_names) else f'key #{self.current_key_index + 1}'

        return {
            'available': True,
            'total_keys': len(self.clients),
            'current_key': current_key_name,
            'current_key_index': self.current_key_index,
        }


# Singleton instance
_youtube_service = None


def get_youtube_service():
    """Get or create YouTube service singleton."""
    global _youtube_service
    if _youtube_service is None:
        _youtube_service = YouTubeService()
    return _youtube_service

