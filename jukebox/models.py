"""
Jukebox application models.
"""

from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.conf import settings
from django.utils import timezone
from datetime import timedelta


class UserManager(BaseUserManager):
    """Custom user manager for email-based authentication."""
    
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    """
    Custom user model with email as the primary identifier.
    """
    username = None  # Remove username field
    email = models.EmailField(unique=True)
    google_id = models.CharField(max_length=255, blank=True, null=True, unique=True)
    display_name = models.CharField(max_length=255)
    avatar_url = models.URLField(blank=True, null=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []  # Email is already required as USERNAME_FIELD
    
    objects = UserManager()
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return self.display_name or self.email
    
    @property
    def is_admin_user(self):
        """Check if user has admin privileges."""
        if self.is_superuser or self.is_staff:
            return True
        try:
            config = AppConfig.get_solo()
            return self in config.admin_users.all()
        except Exception:
            return False


class TokenPool(models.Model):
    """
    Token pool for each user with replenishing logic.
    """
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='token_pool'
    )
    current_tokens = models.IntegerField(default=settings.DEFAULT_MAX_TOKENS)
    max_tokens = models.IntegerField(default=settings.DEFAULT_MAX_TOKENS)
    last_refill_time = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'token_pools'
        verbose_name = 'Token Pool'
        verbose_name_plural = 'Token Pools'
    
    def __str__(self):
        return f"{self.user.display_name}: {self.current_tokens}/{self.max_tokens} tokens"
    
    def refill_tokens(self):
        """
        Refill tokens based on time elapsed since last refill.
        Returns the number of tokens added.
        """
        if self.current_tokens >= self.max_tokens:
            return 0
        
        config = AppConfig.get_solo()
        refill_rate = config.token_refill_minutes
        
        now = timezone.now()
        time_elapsed = now - self.last_refill_time
        minutes_elapsed = time_elapsed.total_seconds() / 60
        
        tokens_to_add = int(minutes_elapsed / refill_rate)
        
        if tokens_to_add > 0:
            self.current_tokens = min(self.current_tokens + tokens_to_add, self.max_tokens)
            # Update last_refill_time to account for the tokens we added
            self.last_refill_time = self.last_refill_time + timedelta(minutes=tokens_to_add * refill_rate)
            self.save()
            return tokens_to_add
        
        return 0
    
    def spend_tokens(self, amount):
        """
        Spend tokens if available.
        Returns True if successful, False if insufficient tokens.
        """
        self.refill_tokens()  # Always refill before checking/spending
        
        if self.current_tokens >= amount:
            self.current_tokens -= amount
            self.save()
            return True
        return False
    
    def add_tokens(self, amount):
        """Add tokens to the pool (for refunds)."""
        self.current_tokens = min(self.current_tokens + amount, self.max_tokens)
        self.save()


class Song(models.Model):
    """
    Represents a song from either Spotify or YouTube.
    """
    SERVICE_CHOICES = [
        ('spotify', 'Spotify'),
        ('youtube', 'YouTube'),
    ]
    
    service = models.CharField(max_length=10, choices=SERVICE_CHOICES)
    service_id = models.CharField(max_length=255)  # Spotify URI or YouTube video ID
    title = models.CharField(max_length=500)
    artist = models.CharField(max_length=500, blank=True)
    duration_ms = models.IntegerField()  # Duration in milliseconds
    thumbnail_url = models.URLField(blank=True, null=True)
    added_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='songs_added'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'songs'
        verbose_name = 'Song'
        verbose_name_plural = 'Songs'
        unique_together = ['service', 'service_id']
        indexes = [
            models.Index(fields=['service', 'service_id']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.artist} ({self.service})"


class QueueItem(models.Model):
    """
    Represents a song in the playback queue.
    """
    STATUS_CHOICES = [
        ('queued', 'Queued'),
        ('playing', 'Playing'),
        ('played', 'Played'),
        ('skipped', 'Skipped'),
    ]
    
    song = models.ForeignKey(Song, on_delete=models.CASCADE, related_name='queue_items')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='queued_songs'
    )
    position = models.IntegerField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='queued')
    skipped_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='songs_skipped'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'queue_items'
        verbose_name = 'Queue Item'
        verbose_name_plural = 'Queue Items'
        ordering = ['position']
        indexes = [
            models.Index(fields=['status', 'position']),
        ]
    
    def __str__(self):
        return f"#{self.position}: {self.song.title} ({self.status})"
    
    def can_remove(self, user):
        """Check if a user can remove this queue item."""
        # Can only remove if it's your song and it's not currently playing
        return self.user == user and self.status == 'queued'
    
    def can_veto(self, user):
        """Check if a user can veto this song."""
        # Can veto if it's currently playing
        return self.status == 'playing'


class PlaybackState(models.Model):
    """
    Singleton model to track the current playback state.
    Only one instance should exist.
    """
    current_song = models.ForeignKey(
        QueueItem,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='playback_state'
    )
    playback_position_ms = models.IntegerField(default=0)
    is_playing = models.BooleanField(default=False)
    started_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'playback_state'
        verbose_name = 'Playback State'
        verbose_name_plural = 'Playback State'
    
    def __str__(self):
        if self.current_song:
            return f"Playing: {self.current_song.song.title}"
        return "No song playing"
    
    @classmethod
    def get_solo(cls):
        """Get or create the singleton instance."""
        obj, created = cls.objects.get_or_create(pk=1)
        return obj
    
    def save(self, *args, **kwargs):
        """Override save to ensure singleton behavior."""
        self.pk = 1
        super().save(*args, **kwargs)
    
    def delete(self, *args, **kwargs):
        """Prevent deletion of the singleton."""
        pass
    
    @classmethod
    def load(cls):
        """Load the singleton instance."""
        return cls.get_solo()


class AppConfig(models.Model):
    """
    Singleton model for application configuration.
    Only one instance should exist.
    """
    # Spotify configuration
    spotify_client_id = models.CharField(max_length=255, blank=True)
    spotify_client_secret = models.CharField(max_length=255, blank=True)
    spotify_refresh_token = models.CharField(max_length=255, blank=True)
    
    # YouTube configuration
    youtube_api_key = models.CharField(max_length=255, blank=True)
    
    # Token system configuration
    max_tokens_per_user = models.IntegerField(default=settings.DEFAULT_MAX_TOKENS)
    token_refill_minutes = models.IntegerField(default=settings.DEFAULT_TOKEN_REFILL_MINUTES)
    queue_cost = models.IntegerField(default=settings.DEFAULT_QUEUE_COST)
    veto_cost = models.IntegerField(default=settings.DEFAULT_VETO_COST)
    
    # Admin users (in addition to superusers/staff)
    admin_users = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        blank=True,
        related_name='admin_for_app'
    )
    
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'app_config'
        verbose_name = 'App Configuration'
        verbose_name_plural = 'App Configuration'
    
    def __str__(self):
        return "Jukebox Configuration"
    
    @classmethod
    def get_solo(cls):
        """Get or create the singleton instance."""
        obj, created = cls.objects.get_or_create(pk=1)
        return obj
    
    def save(self, *args, **kwargs):
        """Override save to ensure singleton behavior."""
        self.pk = 1
        super().save(*args, **kwargs)
    
    def delete(self, *args, **kwargs):
        """Prevent deletion of the singleton."""
        pass
    
    @classmethod
    def load(cls):
        """Load the singleton instance."""
        return cls.get_solo()
