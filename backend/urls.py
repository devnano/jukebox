"""
URL configuration for Jukebox backend project.
"""

from django.contrib import admin
from django.urls import path, include, re_path
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def root_view(request):
    """Simple root view for development."""
    # Determine frontend URL based on request host
    host = request.get_host()
    if 'jukebox.devnano.me' in host:
        frontend_url = 'http://jukebox.devnano.me:3000'
    elif '192.168.1.28' in host:
        frontend_url = 'http://192.168.1.28:3000'
    else:
        frontend_url = 'http://localhost:3000' if settings.DEBUG else '/'
    
    return JsonResponse({
        'message': 'Jukebox API Server',
        'frontend': frontend_url,
        'api': '/api/',
        'admin': '/admin/',
        'oauth_callback': f"http://{host}/accounts/google/login/callback/",
        'docs': {
            'health': '/api/health/',
            'auth': '/api/auth/',
            'queue': '/api/queue/',
            'music_search': '/api/music/search/?q=query',
        }
    })

urlpatterns = [
    # Root view
    path('', root_view, name='root'),

    # Django admin
    path('admin/', admin.site.urls),

    # API endpoints
    path('api/', include('jukebox.urls')),

    # Authentication endpoints
    path('api/auth/', include('dj_rest_auth.urls')),
    path('api/auth/registration/', include('dj_rest_auth.registration.urls')),
    path('accounts/', include('allauth.urls')),  # Social auth URLs
]

# Serve static and media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

# Serve React app (catch-all for frontend routes) only in production
# In development, React runs on its own dev server (localhost:3000)
if not settings.DEBUG:
    urlpatterns += [
        re_path(r'^.*$', TemplateView.as_view(template_name='index.html'), name='frontend'),
    ]
