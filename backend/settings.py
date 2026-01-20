"""
Django settings for Jukebox backend project.
"""

from pathlib import Path
from decouple import config, Csv
import os

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent


# Quick-start development settings
# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = config('SECRET_KEY', default='django-insecure-change-this-in-production')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = config('DEBUG', default=True, cast=bool)

ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='localhost,127.0.0.1,192.168.1.28,jukebox.devnano.me', cast=Csv())


# Application definition

INSTALLED_APPS = [
    # Django apps
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'django.contrib.sites',  # Required for allauth

    # Third-party apps
    'rest_framework',
    'rest_framework.authtoken',
    'corsheaders',

    # Authentication
    'allauth',
    'allauth.account',
    'allauth.socialaccount',
    'allauth.socialaccount.providers.google',
    'dj_rest_auth',
    'dj_rest_auth.registration',

    # Local apps
    'jukebox',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',  # CORS must be before CommonMiddleware
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    'allauth.account.middleware.AccountMiddleware',  # Required for allauth
]

ROOT_URLCONF = 'backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [
            BASE_DIR / 'frontend' / 'build',  # React build directory
        ],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'backend.wsgi.application'


# Database
# https://docs.djangoproject.com/en/4.2/ref/settings/#databases

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# For production with PostgreSQL, use DATABASE_URL:
# import dj_database_url
# DATABASES['default'] = dj_database_url.config(conn_max_age=600)


# Password validation
# https://docs.djangoproject.com/en/4.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/4.2/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'UTC'

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/4.2/howto/static-files/

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

STATICFILES_DIRS = [
    BASE_DIR / 'frontend' / 'build' / 'static',  # React build static files
] if (BASE_DIR / 'frontend' / 'build' / 'static').exists() else []


# Media files
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'


# Default primary key field type
# https://docs.djangoproject.com/en/4.2/ref/settings/#default-auto-field

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'


# Custom User Model
AUTH_USER_MODEL = 'jukebox.User'


# Django REST Framework
# https://www.django-rest-framework.org/api-guide/settings/

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework.authentication.SessionAuthentication',
        'rest_framework.authentication.TokenAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 50,
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
}

# Add BrowsableAPI renderer in DEBUG mode
if DEBUG:
    REST_FRAMEWORK['DEFAULT_RENDERER_CLASSES'].append(
        'rest_framework.renderers.BrowsableAPIRenderer'
    )


# CORS Settings (updated for local network access)
# https://github.com/adamchainz/django-cors-headers

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://192.168.1.28:3000",  # Local network IP for QR code access
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://192.168.1.28:8000",
    "http://jukebox.devnano.me:3000",  # Dev server on custom domain
    "http://jukebox.devnano.me:8000",  # Backend on custom domain
    "https://jukebox.devnano.me",  # Production domain
    "http://jukebox.devnano.me",   # Fallback (should redirect to HTTPS)
]

CORS_ALLOW_CREDENTIALS = True

# CSRF trusted origins (for POST requests from frontend)
CSRF_TRUSTED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://192.168.1.28:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://192.168.1.28:8000",
    "http://jukebox.devnano.me:3000",  # Dev server on custom domain
    "http://jukebox.devnano.me:8000",  # Backend on custom domain
    "https://jukebox.devnano.me",  # Production domain
    "http://jukebox.devnano.me",
]

# CSRF Cookie Settings for cross-origin requests
CSRF_COOKIE_SAMESITE = 'Lax'  # Allow cross-origin with credentials
CSRF_COOKIE_HTTPONLY = False  # Allow JavaScript to read the cookie
CSRF_COOKIE_SECURE = False  # Set to True in production with HTTPS
CSRF_USE_SESSIONS = False  # Use cookie-based CSRF tokens

# Optionally allow all origins in DEBUG mode (less secure)
# if DEBUG:
#     CORS_ALLOW_ALL_ORIGINS = True


# Django Allauth Settings
# https://django-allauth.readthedocs.io/

SITE_ID = 1

AUTHENTICATION_BACKENDS = [
    # Needed to login by username in Django admin, regardless of `allauth`
    'django.contrib.auth.backends.ModelBackend',
    # `allauth` specific authentication methods, such as login by e-mail
    'allauth.account.auth_backends.AuthenticationBackend',
]

# Allauth configuration
ACCOUNT_AUTHENTICATION_METHOD = 'email'
ACCOUNT_EMAIL_REQUIRED = True
ACCOUNT_USERNAME_REQUIRED = False
ACCOUNT_USER_MODEL_USERNAME_FIELD = None
ACCOUNT_EMAIL_VERIFICATION = 'optional'  # Set to 'mandatory' in production
ACCOUNT_UNIQUE_EMAIL = True

# Social account providers
SOCIALACCOUNT_PROVIDERS = {
    'google': {
        'SCOPE': [
            'profile',
            'email',
        ],
        'AUTH_PARAMS': {
            'access_type': 'online',
        },
        # Note: OAuth credentials are configured via SocialApp in the database
        # See jukebox/admin.py or Django admin to manage credentials
    }
}

# Social account adapter
SOCIALACCOUNT_ADAPTER = 'jukebox.adapters.CustomSocialAccountAdapter'

# Redirect URLs - redirect to frontend after login/logout
# Determine frontend URL based on APP_URL
app_url = config('APP_URL', default='http://localhost:8000')
if 'jukebox.devnano.me' in app_url:
    FRONTEND_URL = 'http://jukebox.devnano.me:3000'
elif '192.168.1.28' in app_url:
    FRONTEND_URL = 'http://192.168.1.28:3000'
else:
    FRONTEND_URL = 'http://localhost:3000'

LOGIN_REDIRECT_URL = f'{FRONTEND_URL}/jukebox'
ACCOUNT_LOGOUT_REDIRECT_URL = f'{FRONTEND_URL}/login'


# dj-rest-auth settings
REST_AUTH = {
    'USE_JWT': False,  # Using token auth for simplicity
    'SESSION_LOGIN': True,
    'REGISTER_SERIALIZER': 'jukebox.serializers.CustomRegisterSerializer',
    'LOGOUT_ON_PASSWORD_CHANGE': False,
}

# Override logout redirect
ACCOUNT_LOGOUT_ON_GET = True  # Allow GET request for logout


# Application-specific settings

# Application URLs (for QR codes and frontend/backend communication)
# FRONTEND_URL is set dynamically above based on APP_URL
BACKEND_URL = config('BACKEND_URL', default='http://jukebox.devnano.me:8000')
APP_URL = config('APP_URL', default='http://jukebox.devnano.me:8000')  # Used for QR code generation

# Spotify API credentials
SPOTIFY_CLIENT_ID = config('SPOTIFY_CLIENT_ID', default='')
SPOTIFY_CLIENT_SECRET = config('SPOTIFY_CLIENT_SECRET', default='')
SPOTIFY_REDIRECT_URI = config('SPOTIFY_REDIRECT_URI', default='https://jukebox.devnano.me/api/spotify/callback/')

# YouTube API credentials
YOUTUBE_API_KEY = config('YOUTUBE_API_KEY', default='')
YOUTUBE_API_KEY_SECONDARY = config('YOUTUBE_API_KEY_SECONDARY', default='')
YOUTUBE_API_KEY_TERTIARY = config('YOUTUBE_API_KEY_TERTIARY', default='')
YOUTUBE_API_KEY_QUATERNARY = config('YOUTUBE_API_KEY_QUATERNARY', default='')
YOUTUBE_API_KEY_QUINARY = config('YOUTUBE_API_KEY_QUINARY', default='')

# Token system defaults
DEFAULT_MAX_TOKENS = 3
DEFAULT_TOKEN_REFILL_MINUTES = 15
DEFAULT_QUEUE_COST = 1
DEFAULT_VETO_COST = 1
DEFAULT_MAX_SONGS_PER_USER_IN_QUEUE = 2


# Logging configuration
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'verbose',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
    'loggers': {
        'django': {
            'handlers': ['console'],
            'level': config('DJANGO_LOG_LEVEL', default='INFO'),
            'propagate': False,
        },
        'jukebox': {
            'handlers': ['console'],
            'level': 'DEBUG' if DEBUG else 'INFO',
            'propagate': False,
        },
    },
}
