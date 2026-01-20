"""
Queue management service.
"""

from django.db import transaction
from django.utils import timezone
from ..models import Song, QueueItem, PlaybackState, AppConfig
from .tokens import TokenService
import logging

logger = logging.getLogger(__name__)


class QueueService:
    """Service for managing the music queue."""

    @staticmethod
    def get_queue():
        """
        Get all queued songs in order.

        Returns:
            QuerySet of QueueItem objects with status 'queued' (upcoming songs only)
        """
        return QueueItem.objects.filter(
            status='queued'
        ).select_related('song', 'user', 'skipped_by').order_by('position')

    @staticmethod
    def get_currently_playing():
        """
        Get the currently playing song.

        Returns:
            QueueItem instance or None
        """
        return QueueItem.objects.filter(status='playing').select_related('song', 'user').first()

    @staticmethod
    @transaction.atomic
    def add_to_queue(user, song_data):
        """
        Add a song to the queue.

        Args:
            user: User instance
            song_data: Dictionary with song information

        Returns:
            Tuple of (success: bool, message: str, queue_item: QueueItem or None)
        """
        config = AppConfig.get_solo()
        queue_cost = config.queue_cost

        # Check if user has enough tokens
        if not TokenService.can_afford(user, queue_cost):
            return False, f"Insufficient tokens. Need {queue_cost}, have {TokenService.get_balance(user)}", None

        # Check if user has reached their queue limit
        user_songs_in_queue = QueueItem.objects.filter(
            user=user,
            status__in=['queued', 'playing']
        ).count()

        max_songs_per_user = config.max_songs_per_user_in_queue
        if user_songs_in_queue >= max_songs_per_user:
            return False, f"You can only have {max_songs_per_user} song(s) in the queue at a time", None

        # Get or create song
        song, created = Song.objects.get_or_create(
            service=song_data['service'],
            service_id=song_data['service_id'],
            defaults={
                'title': song_data['title'],
                'artist': song_data.get('artist', ''),
                'duration_ms': song_data['duration_ms'],
                'thumbnail_url': song_data.get('thumbnail_url'),
                'added_by': user,
            }
        )

        if created:
            logger.info(f"Created new song: {song.title}")

        # Get next position in queue
        last_item = QueueItem.objects.filter(status__in=['queued', 'playing']).order_by('-position').first()
        next_position = (last_item.position + 1) if last_item else 1

        # Create queue item
        queue_item = QueueItem.objects.create(
            song=song,
            user=user,
            position=next_position,
            status='queued'
        )

        # Spend tokens
        if not TokenService.spend_tokens(user, queue_cost):
            # This shouldn't happen due to the check above, but handle it anyway
            queue_item.delete()
            return False, "Failed to spend tokens", None

        logger.info(f"User {user.id} added '{song.title}' to queue at position {next_position}")
        return True, "Song added to queue", queue_item

    @staticmethod
    @transaction.atomic
    def remove_from_queue(queue_item, requesting_user):
        """
        Remove a song from the queue (owner only, not currently playing).

        Args:
            queue_item: QueueItem instance
            requesting_user: User requesting the removal

        Returns:
            Tuple of (success: bool, message: str)
        """
        # Check if user owns this queue item
        if queue_item.user != requesting_user:
            return False, "You can only remove your own songs"

        # Check if song is currently playing
        if queue_item.status == 'playing':
            return False, "Cannot remove currently playing song. Use veto instead."

        # Check if song is already played/skipped
        if queue_item.status in ['played', 'skipped']:
            return False, "Song has already been played or skipped"

        config = AppConfig.get_solo()
        queue_cost = config.queue_cost

        # Refund tokens
        TokenService.refund_tokens(requesting_user, queue_cost)

        # Update positions of songs after this one
        position = queue_item.position
        QueueItem.objects.filter(position__gt=position, status='queued').update(
            position=models.F('position') - 1
        )

        # Delete the queue item
        queue_item.delete()

        logger.info(f"User {requesting_user.id} removed queue item at position {position}")
        return True, "Song removed from queue and token refunded"

    @staticmethod
    @transaction.atomic
    def veto_current_song(user):
        """
        Veto (skip) the currently playing song.

        Args:
            user: User requesting the veto

        Returns:
            Tuple of (success: bool, message: str)
        """
        config = AppConfig.get_solo()
        veto_cost = config.veto_cost

        # Get currently playing song
        current_song = QueueService.get_currently_playing()
        if not current_song:
            return False, "No song is currently playing"

        # Check if user is admin (free veto)
        is_admin = user.is_admin_user

        if not is_admin:
            # Check if user has enough tokens
            if not TokenService.can_afford(user, veto_cost):
                return False, f"Insufficient tokens. Need {veto_cost}, have {TokenService.get_balance(user)}"

            # Spend tokens
            if not TokenService.spend_tokens(user, veto_cost):
                return False, "Failed to spend tokens"

        # Mark song as skipped
        current_song.status = 'skipped'
        current_song.skipped_by = user
        current_song.save()

        # Advance to next song
        QueueService.advance_to_next()

        if is_admin:
            logger.info(f"Admin user {user.id} vetoed song '{current_song.song.title}'")
        else:
            logger.info(f"User {user.id} vetoed song '{current_song.song.title}' for {veto_cost} tokens")

        return True, "Song skipped"

    @staticmethod
    @transaction.atomic
    def advance_to_next():
        """
        Advance to the next song in the queue.
        Marks current song as played and starts the next one.

        Returns:
            QueueItem of next song or None
        """
        # Mark current song as played (if not already skipped)
        current_song = QueueService.get_currently_playing()
        if current_song and current_song.status == 'playing':
            current_song.status = 'played'
            current_song.save()

        # Get next queued song
        next_song = QueueItem.objects.filter(status='queued').order_by('position').first()

        if next_song:
            next_song.status = 'playing'
            next_song.save()

            # Update playback state
            playback_state = PlaybackState.get_solo()
            playback_state.current_song = next_song
            playback_state.playback_position_ms = 0
            playback_state.is_playing = True
            playback_state.started_at = timezone.now()
            playback_state.save()

            logger.info(f"Advanced to next song: '{next_song.song.title}' at position {next_song.position}")
            return next_song
        else:
            # No more songs in queue
            playback_state = PlaybackState.get_solo()
            playback_state.current_song = None
            playback_state.is_playing = False
            playback_state.playback_position_ms = 0
            playback_state.started_at = None
            playback_state.save()

            logger.info("Queue is empty, playback stopped")
            return None

    @staticmethod
    def update_playback_position(position_ms):
        """
        Update the playback position.

        Args:
            position_ms: Playback position in milliseconds
        """
        playback_state = PlaybackState.get_solo()
        playback_state.playback_position_ms = position_ms
        playback_state.save(update_fields=['playback_position_ms', 'updated_at'])

    @staticmethod
    def get_playback_state():
        """
        Get the current playback state.

        Returns:
            PlaybackState instance
        """
        return PlaybackState.get_solo()


# Import at the bottom to avoid circular import
from django.db import models

