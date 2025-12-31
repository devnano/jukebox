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
        self.client = None
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize YouTube API client with credentials."""
        try:
            api_key = settings.YOUTUBE_API_KEY
            
            if not api_key:
                logger.warning("YouTube API key not configured")
                return
            
            self.client = build('youtube', 'v3', developerKey=api_key)
            logger.info("YouTube client initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize YouTube client: {e}")
            self.client = None
    
    def search(self, query, limit=20):
        """
        Search for videos on YouTube.
        
        Args:
            query: Search query string
            limit: Maximum number of results (default: 20)
        
        Returns:
            List of video dictionaries with standardized format
        """
        if not self.client:
            logger.error("YouTube client not initialized")
            return []
        
        try:
            # Search for videos
            search_response = self.client.search().list(
                q=query,
                part='id,snippet',
                maxResults=limit,
                type='video',
                videoCategoryId='10'  # Music category
            ).execute()
            
            video_ids = [item['id']['videoId'] for item in search_response.get('items', [])]
            
            if not video_ids:
                return []
            
            # Get video details including duration
            videos_response = self.client.videos().list(
                id=','.join(video_ids),
                part='contentDetails,snippet'
            ).execute()
            
            return [self._format_video(video) for video in videos_response.get('items', [])]
        except HttpError as e:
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
        if not self.client:
            logger.error("YouTube client not initialized")
            return None
        
        try:
            # Extract video ID from URL if needed
            if 'youtube.com' in video_id or 'youtu.be' in video_id:
                video_id = self._extract_video_id(video_id)
            
            response = self.client.videos().list(
                id=video_id,
                part='contentDetails,snippet'
            ).execute()
            
            items = response.get('items', [])
            if items:
                return self._format_video(items[0])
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
        return self.client is not None


# Singleton instance
_youtube_service = None


def get_youtube_service():
    """Get or create YouTube service singleton."""
    global _youtube_service
    if _youtube_service is None:
        _youtube_service = YouTubeService()
    return _youtube_service

