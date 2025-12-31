"""
Serializers for the Jukebox API.
"""

from rest_framework import serializers
from dj_rest_auth.registration.serializers import RegisterSerializer
from .models import User, TokenPool, Song, QueueItem, PlaybackState, AppConfig


class CustomRegisterSerializer(RegisterSerializer):
    """
    Custom registration serializer.
    """
    display_name = serializers.CharField(max_length=255, required=False)
    
    def custom_signup(self, request, user):
        """Handle custom signup logic."""
        user.display_name = self.validated_data.get('display_name', '')
        user.save()


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model."""
    is_admin = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'email', 'display_name', 'avatar_url', 'is_admin']
        read_only_fields = ['id', 'email']
    
    def get_is_admin(self, obj):
        return obj.is_admin_user


class TokenPoolSerializer(serializers.ModelSerializer):
    """Serializer for TokenPool model."""
    next_refill_seconds = serializers.SerializerMethodField()
    
    class Meta:
        model = TokenPool
        fields = ['current_tokens', 'max_tokens', 'last_refill_time', 'next_refill_seconds']
        read_only_fields = ['last_refill_time']
    
    def get_next_refill_seconds(self, obj):
        """Calculate seconds until next token refill."""
        from django.utils import timezone
        from datetime import timedelta
        
        config = AppConfig.get_solo()
        refill_rate = config.token_refill_minutes
        
        next_refill_time = obj.last_refill_time + timedelta(minutes=refill_rate)
        now = timezone.now()
        
        if next_refill_time > now:
            return int((next_refill_time - now).total_seconds())
        return 0


class SongSerializer(serializers.ModelSerializer):
    """Serializer for Song model."""
    added_by_name = serializers.CharField(source='added_by.display_name', read_only=True)
    
    class Meta:
        model = Song
        fields = [
            'id', 'service', 'service_id', 'title', 'artist',
            'duration_ms', 'thumbnail_url', 'added_by', 'added_by_name', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class QueueItemSerializer(serializers.ModelSerializer):
    """Serializer for QueueItem model."""
    song = SongSerializer(read_only=True)
    user_name = serializers.CharField(source='user.display_name', read_only=True)
    skipped_by_name = serializers.CharField(source='skipped_by.display_name', read_only=True)
    can_remove = serializers.SerializerMethodField()
    
    class Meta:
        model = QueueItem
        fields = [
            'id', 'song', 'user', 'user_name', 'position', 'status',
            'skipped_by', 'skipped_by_name', 'created_at', 'can_remove'
        ]
        read_only_fields = ['id', 'position', 'status', 'skipped_by', 'created_at']
    
    def get_can_remove(self, obj):
        """Check if current user can remove this item."""
        request = self.context.get('request')
        if request and request.user:
            return obj.can_remove(request.user)
        return False


class PlaybackStateSerializer(serializers.ModelSerializer):
    """Serializer for PlaybackState model."""
    current_song = QueueItemSerializer(read_only=True)
    
    class Meta:
        model = PlaybackState
        fields = ['current_song', 'playback_position_ms', 'is_playing', 'started_at', 'updated_at']
        read_only_fields = ['updated_at']


class AppConfigSerializer(serializers.ModelSerializer):
    """Serializer for AppConfig model."""
    
    class Meta:
        model = AppConfig
        fields = [
            'max_tokens_per_user', 'token_refill_minutes',
            'queue_cost', 'veto_cost', 'updated_at'
        ]
        read_only_fields = ['updated_at']


# Simplified serializers for creating queue items

class AddToQueueSerializer(serializers.Serializer):
    """Serializer for adding a song to the queue."""
    service = serializers.ChoiceField(choices=['spotify', 'youtube'])
    service_id = serializers.CharField(max_length=255)
    title = serializers.CharField(max_length=500)
    artist = serializers.CharField(max_length=500, required=False, allow_blank=True)
    duration_ms = serializers.IntegerField()
    thumbnail_url = serializers.URLField(required=False, allow_blank=True)


class MusicSearchResultSerializer(serializers.Serializer):
    """Serializer for music search results."""
    service = serializers.CharField()
    service_id = serializers.CharField()
    title = serializers.CharField()
    artist = serializers.CharField()
    duration_ms = serializers.IntegerField()
    thumbnail_url = serializers.URLField(required=False, allow_null=True)
    album = serializers.CharField(required=False)

