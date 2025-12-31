"""
API Views for the Jukebox application.
"""

from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import F
from .models import User, TokenPool, Song, QueueItem, PlaybackState, AppConfig
from .serializers import (
    UserSerializer, TokenPoolSerializer, SongSerializer,
    QueueItemSerializer, PlaybackStateSerializer, AppConfigSerializer,
    AddToQueueSerializer, MusicSearchResultSerializer
)
from .services.spotify import get_spotify_service
from .services.youtube import get_youtube_service
from .services.tokens import TokenService
from .services.queue import QueueService
import logging

logger = logging.getLogger(__name__)


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing user information.
    """
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return User.objects.all()

    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user information."""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)


class TokenViewSet(viewsets.ViewSet):
    """
    ViewSet for managing user tokens.
    """
    permission_classes = [IsAuthenticated]

    def list(self, request):
        """Get current user's token balance."""
        pool = TokenService.get_or_create_pool(request.user)
        pool.refill_tokens()  # Refill before returning
        serializer = TokenPoolSerializer(pool)
        return Response(serializer.data)


class MusicSearchViewSet(viewsets.ViewSet):
    """
    ViewSet for searching music across services.
    """
    permission_classes = [IsAuthenticated]

    def list(self, request):
        """
        Search for music.
        Query params:
            q: search query
            service: 'spotify', 'youtube', or 'all' (default)
            limit: max results per service (default: 20)
        """
        query = request.query_params.get('q', '').strip()
        service = request.query_params.get('service', 'all').lower()
        limit = int(request.query_params.get('limit', 20))

        if not query:
            return Response({'error': 'Query parameter "q" is required'}, status=status.HTTP_400_BAD_REQUEST)

        results = []

        # Search Spotify
        if service in ['spotify', 'all']:
            spotify_service = get_spotify_service()
            if spotify_service.is_available():
                try:
                    spotify_results = spotify_service.search(query, limit=limit)
                    results.extend(spotify_results)
                except Exception as e:
                    logger.error(f"Spotify search error: {e}")

        # Search YouTube
        if service in ['youtube', 'all']:
            youtube_service = get_youtube_service()
            if youtube_service.is_available():
                try:
                    youtube_results = youtube_service.search(query, limit=limit)
                    results.extend(youtube_results)
                except Exception as e:
                    logger.error(f"YouTube search error: {e}")

        serializer = MusicSearchResultSerializer(results, many=True)
        return Response(serializer.data)


class QueueViewSet(viewsets.ViewSet):
    """
    ViewSet for managing the music queue.
    """
    permission_classes = [IsAuthenticated]

    def list(self, request):
        """Get the current queue."""
        queue = QueueService.get_queue()
        serializer = QueueItemSerializer(queue, many=True, context={'request': request})
        return Response(serializer.data)

    def create(self, request):
        """Add a song to the queue."""
        serializer = AddToQueueSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        success, message, queue_item = QueueService.add_to_queue(
            user=request.user,
            song_data=serializer.validated_data
        )

        if success:
            response_serializer = QueueItemSerializer(queue_item, context={'request': request})
            return Response({
                'message': message,
                'queue_item': response_serializer.data
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({'error': message}, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, pk=None):
        """Remove a song from the queue (owner only)."""
        try:
            queue_item = QueueItem.objects.get(pk=pk)
        except QueueItem.DoesNotExist:
            return Response({'error': 'Queue item not found'}, status=status.HTTP_404_NOT_FOUND)

        success, message = QueueService.remove_from_queue(queue_item, request.user)

        if success:
            return Response({'message': message}, status=status.HTTP_200_OK)
        else:
            return Response({'error': message}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def current(self, request):
        """Get the currently playing song."""
        current_song = QueueService.get_currently_playing()
        if current_song:
            serializer = QueueItemSerializer(current_song, context={'request': request})
            return Response(serializer.data)
        return Response({'message': 'No song currently playing'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'])
    def veto(self, request):
        """Veto/skip the currently playing song."""
        success, message = QueueService.veto_current_song(request.user)

        if success:
            return Response({'message': message}, status=status.HTTP_200_OK)
        else:
            return Response({'error': message}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def veto_queued(self, request, pk=None):
        """Veto/skip a queued song (not currently playing)."""
        try:
            queue_item = QueueItem.objects.get(pk=pk, status='queued')
        except QueueItem.DoesNotExist:
            return Response({'error': 'Song not found in queue or already played'}, status=status.HTTP_404_NOT_FOUND)

        # Check if user is admin (free veto)
        is_admin = request.user.is_admin_user
        
        if not is_admin:
            # Check if user has enough tokens (2 for veto)
            config = AppConfig.get_solo()
            veto_cost = config.veto_cost
            
            if not TokenService.can_afford(request.user, veto_cost):
                return Response(
                    {'error': f'Insufficient tokens. Need {veto_cost} tokens to veto.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Spend tokens
            if not TokenService.spend_tokens(request.user, veto_cost):
                return Response({'error': 'Failed to spend tokens'}, status=status.HTTP_400_BAD_REQUEST)

        # Mark as skipped
        queue_item.status = 'skipped'
        queue_item.skipped_by = request.user
        queue_item.save()

        logger.info(f"User {request.user.id} vetoed queued song '{queue_item.song.title}' (ID: {queue_item.id})")

        return Response({
            'message': 'Song vetoed and removed from queue',
            'refunded_tokens': 0 if is_admin else veto_cost
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def history(self, request):
        """
        Get playlist history (completed and vetoed songs).
        Returns songs in reverse chronological order (most recent first).
        """
        # Get completed and skipped songs, ordered by most recent first
        history_items = QueueItem.objects.filter(
            status__in=['played', 'skipped']
        ).select_related(
            'song', 'user', 'skipped_by'
        ).order_by('-updated_at')[:50]  # Limit to last 50 songs

        serializer = QueueItemSerializer(history_items, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def advance(self, request):
        """Advance to the next song (automatic/system use)."""
        next_song = QueueService.advance_to_next()

        if next_song:
            serializer = QueueItemSerializer(next_song, context={'request': request})
            return Response({
                'message': 'Advanced to next song',
                'queue_item': serializer.data
            }, status=status.HTTP_200_OK)
        else:
            return Response({'message': 'Queue is empty'}, status=status.HTTP_200_OK)


class PlaybackViewSet(viewsets.ViewSet):
    """
    ViewSet for playback state management.
    """
    permission_classes = [IsAuthenticated]

    def list(self, request):
        """Get current playback state."""
        playback_state = QueueService.get_playback_state()
        serializer = PlaybackStateSerializer(playback_state)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def update_position(self, request):
        """
        Update playback position.
        Body: {"position_ms": integer}
        """
        position_ms = request.data.get('position_ms')
        if position_ms is None:
            return Response({'error': 'position_ms is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            position_ms = int(position_ms)
        except (ValueError, TypeError):
            return Response({'error': 'position_ms must be an integer'}, status=status.HTTP_400_BAD_REQUEST)

        QueueService.update_playback_position(position_ms)
        return Response({'message': 'Position updated'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def play(self, request):
        """Start/resume playback (admin only)."""
        if not request.user.is_admin_user:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)

        playback_state = PlaybackState.get_solo()
        playback_state.is_playing = True
        playback_state.save()

        return Response({'message': 'Playback started'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def pause(self, request):
        """Pause playback (admin only)."""
        if not request.user.is_admin_user:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)

        playback_state = PlaybackState.get_solo()
        playback_state.is_playing = False
        playback_state.save()

        return Response({'message': 'Playback paused'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def start(self, request):
        """
        Start playback if there are songs in the queue and nothing is currently playing.
        Anyone can call this to initiate playback.
        """
        playback_state = PlaybackState.get_solo()

        # If something is already playing, nothing to do
        if playback_state.current_song:
            return Response({
                'message': 'Already playing',
                'current_song': QueueItemSerializer(playback_state.current_song).data
            }, status=status.HTTP_200_OK)

        # Try to advance to the first queued song
        QueueService.advance_to_next()

        # Check if we successfully started playback
        playback_state.refresh_from_db()
        if playback_state.current_song:
            return Response({
                'message': 'Playback started',
                'current_song': QueueItemSerializer(playback_state.current_song).data
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'message': 'No songs in queue',
                'current_song': None
            }, status=status.HTTP_200_OK)


class ConfigViewSet(viewsets.ViewSet):
    """
    ViewSet for app configuration.
    """
    permission_classes = [IsAuthenticated]

    def list(self, request):
        """Get app configuration (public info only)."""
        config = AppConfig.get_solo()
        serializer = AppConfigSerializer(config)
        return Response(serializer.data)


# Simple API view for health check
@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """Health check endpoint."""
    return Response({
        'status': 'healthy',
        'spotify_available': get_spotify_service().is_available(),
        'youtube_available': get_youtube_service().is_available(),
    })


# CSRF token endpoint
@api_view(['GET'])
@permission_classes([AllowAny])
def csrf_token(request):
    """
    Get CSRF token.
    This endpoint ensures the CSRF cookie is set for the client.
    """
    from django.middleware.csrf import get_token
    token = get_token(request)
    return Response({'csrfToken': token})
