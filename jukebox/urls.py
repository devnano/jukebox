"""
URL configuration for Jukebox API.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Create a router and register our viewsets
router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='user')
router.register(r'tokens', views.TokenViewSet, basename='token')
router.register(r'music/search', views.MusicSearchViewSet, basename='music-search')
router.register(r'queue', views.QueueViewSet, basename='queue')
router.register(r'playback', views.PlaybackViewSet, basename='playback')
router.register(r'config', views.ConfigViewSet, basename='config')

urlpatterns = [
    path('', include(router.urls)),
    path('health/', views.health_check, name='health-check'),
    path('csrf/', views.csrf_token, name='csrf-token'),
]

