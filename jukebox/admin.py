"""
Django admin configuration for Jukebox models.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, TokenPool, Song, QueueItem, PlaybackState, AppConfig


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin interface for User model."""
    
    list_display = ['email', 'display_name', 'is_staff', 'is_superuser', 'date_joined']
    list_filter = ['is_staff', 'is_superuser', 'date_joined']
    search_fields = ['email', 'display_name', 'google_id']
    ordering = ['-date_joined']
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('display_name', 'avatar_url', 'google_id')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'display_name', 'password1', 'password2'),
        }),
    )


@admin.register(TokenPool)
class TokenPoolAdmin(admin.ModelAdmin):
    """Admin interface for TokenPool model."""
    
    list_display = ['user', 'current_tokens', 'max_tokens', 'last_refill_time']
    list_filter = ['last_refill_time']
    search_fields = ['user__email', 'user__display_name']
    readonly_fields = ['last_refill_time']
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # Editing an existing object
            return self.readonly_fields + ['user']
        return self.readonly_fields


@admin.register(Song)
class SongAdmin(admin.ModelAdmin):
    """Admin interface for Song model."""
    
    list_display = ['title', 'artist', 'service', 'duration_display', 'added_by', 'created_at']
    list_filter = ['service', 'created_at']
    search_fields = ['title', 'artist', 'service_id']
    readonly_fields = ['created_at']
    
    def duration_display(self, obj):
        """Display duration in minutes:seconds format."""
        seconds = obj.duration_ms // 1000
        minutes = seconds // 60
        seconds = seconds % 60
        return f"{minutes}:{seconds:02d}"
    duration_display.short_description = 'Duration'


@admin.register(QueueItem)
class QueueItemAdmin(admin.ModelAdmin):
    """Admin interface for QueueItem model."""
    
    list_display = ['position', 'song', 'user', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['song__title', 'user__display_name']
    readonly_fields = ['created_at']
    ordering = ['position']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related('song', 'user', 'skipped_by')


@admin.register(PlaybackState)
class PlaybackStateAdmin(admin.ModelAdmin):
    """Admin interface for PlaybackState model."""
    
    list_display = ['current_song', 'is_playing', 'playback_position_display', 'updated_at']
    readonly_fields = ['updated_at']
    
    def playback_position_display(self, obj):
        """Display playback position in minutes:seconds format."""
        seconds = obj.playback_position_ms // 1000
        minutes = seconds // 60
        seconds = seconds % 60
        return f"{minutes}:{seconds:02d}"
    playback_position_display.short_description = 'Position'
    
    def has_add_permission(self, request):
        """Prevent adding new PlaybackState instances (singleton)."""
        return False
    
    def has_delete_permission(self, request, obj=None):
        """Prevent deleting PlaybackState (singleton)."""
        return False


@admin.register(AppConfig)
class AppConfigAdmin(admin.ModelAdmin):
    """Admin interface for AppConfig model."""
    
    fieldsets = (
        ('Spotify Configuration', {
            'fields': ('spotify_client_id', 'spotify_client_secret', 'spotify_refresh_token'),
        }),
        ('YouTube Configuration', {
            'fields': ('youtube_api_key',),
        }),
        ('Token System', {
            'fields': ('max_tokens_per_user', 'token_refill_minutes', 'queue_cost', 'veto_cost'),
        }),
        ('Admin Users', {
            'fields': ('admin_users',),
            'description': 'Select users who should have admin privileges (in addition to superusers and staff).'
        }),
        ('Metadata', {
            'fields': ('updated_at',),
        }),
    )
    
    readonly_fields = ['updated_at']
    
    def has_add_permission(self, request):
        """Prevent adding new AppConfig instances (singleton)."""
        return False
    
    def has_delete_permission(self, request, obj=None):
        """Prevent deleting AppConfig (singleton)."""
        return False
