# Production Setup - jukebox.devnano.me

## Domain Configuration

Your jukebox will be accessible at: **https://jukebox.devnano.me**

---

## 1. Update Google OAuth Console

Go to: https://console.cloud.google.com/apis/credentials?project=jukebox-482917

Edit your OAuth 2.0 Client ID and add these **production origins**:

### Authorized JavaScript origins:
```
https://jukebox.devnano.me
http://jukebox.devnano.me
```

### Authorized redirect URIs:
```
https://jukebox.devnano.me/accounts/google/login/callback/
http://jukebox.devnano.me/accounts/google/login/callback/
```

**Keep the localhost and 192.168.1.28 origins for local development!**

---

## 2. Update Spotify Dashboard

Go to: https://developer.spotify.com/dashboard

Edit your app settings and add these **Redirect URIs**:

```
https://jukebox.devnano.me/api/spotify/callback/
http://jukebox.devnano.me/api/spotify/callback/
```

---

## 3. Production .env File

Create a production `.env` file with:

```bash
# Django Settings
SECRET_KEY=<generate-new-random-secret-key-for-production>
DEBUG=False
ALLOWED_HOSTS=jukebox.devnano.me

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Spotify API
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_REDIRECT_URI=https://jukebox.devnano.me/api/spotify/callback/

# YouTube Data API
YOUTUBE_API_KEY=your-youtube-api-key

# Application URLs (Production)
FRONTEND_URL=https://jukebox.devnano.me
BACKEND_URL=https://jukebox.devnano.me
APP_URL=https://jukebox.devnano.me
```

**Important:** Generate a new SECRET_KEY for production:
```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

---

## 4. Development .env File

For local development, keep a separate `.env.development`:

```bash
# Django Settings
SECRET_KEY=django-insecure-h!v4%m#8q2^g7-5t@61$a(=kat*g829t8n4!c@x)hlc26%xb&8
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,192.168.1.28

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Spotify API
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_REDIRECT_URI=http://192.168.1.28:8000/api/spotify/callback/

# YouTube Data API
YOUTUBE_API_KEY=your-youtube-api-key

# Application URLs (Local Network)
FRONTEND_URL=http://192.168.1.28:3000
BACKEND_URL=http://192.168.1.28:8000
APP_URL=http://192.168.1.28:3000
```

---

## 5. Django Admin Configuration

After deploying to production:

1. Access Django admin: `https://jukebox.devnano.me/admin/`
2. Go to **Sites** → Edit the default site:
   - Domain name: `jukebox.devnano.me`
   - Display name: `Jukebox`
3. Go to **Social applications** → Add/Edit Google:
   - Provider: Google
   - Name: Google OAuth
   - Client ID: `your-google-client-id.apps.googleusercontent.com`
   - Secret key: `your-google-client-secret`
   - Sites: Select `jukebox.devnano.me`

---

## 6. SSL/HTTPS Configuration

### Option A: Behind a Reverse Proxy (Nginx/Caddy)

If using a reverse proxy that handles SSL:

**Nginx example:**
```nginx
server {
    listen 443 ssl http2;
    server_name jukebox.devnano.me;

    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/key.pem;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static/ {
        alias /path/to/jukebox/staticfiles/;
    }
}
```

**Caddy example (automatic SSL):**
```
jukebox.devnano.me {
    reverse_proxy localhost:8000
}
```

Add to Django settings:
```python
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
```

### Option B: Django with SSL

If running Django directly with SSL (not recommended for production):
```bash
pip install django-sslserver
python manage.py runsslserver 0.0.0.0:443 --certificate cert.pem --key key.pem
```

---

## 7. Production Settings Checklist

Add these to `settings.py` for production:

```python
if not DEBUG:
    # Security settings
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_BROWSER_XSS_FILTER = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    X_FRAME_OPTIONS = 'DENY'
    SECURE_HSTS_SECONDS = 31536000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True

    # Email verification in production
    ACCOUNT_EMAIL_VERIFICATION = 'mandatory'
```

---

## 8. Complete OAuth Origins Reference

After adding production domain, your complete origins should be:

### Google Cloud Console - Authorized JavaScript origins:
```
http://localhost:8000
http://127.0.0.1:8000
http://192.168.1.28:8000
http://localhost:3000
http://127.0.0.1:3000
http://192.168.1.28:3000
https://jukebox.devnano.me
http://jukebox.devnano.me
```

### Google Cloud Console - Authorized redirect URIs:
```
http://localhost:8000/accounts/google/login/callback/
http://127.0.0.1:8000/accounts/google/login/callback/
http://192.168.1.28:8000/accounts/google/login/callback/
https://jukebox.devnano.me/accounts/google/login/callback/
http://jukebox.devnano.me/accounts/google/login/callback/
```

### Spotify Dashboard - Redirect URIs:
```
http://localhost:8000/api/spotify/callback/
http://127.0.0.1:8000/api/spotify/callback/
http://192.168.1.28:8000/api/spotify/callback/
https://jukebox.devnano.me/api/spotify/callback/
http://jukebox.devnano.me/api/spotify/callback/
```

---

## 9. Deployment

```bash
# Collect static files
python manage.py collectstatic --no-input

# Run migrations
python manage.py migrate

# Create superuser (if needed)
python manage.py createsuperuser

# Start with gunicorn (production)
pip install gunicorn
gunicorn backend.wsgi:application --bind 0.0.0.0:8000 --workers 3
```

---

## 10. QR Code for Production

Generate QR codes pointing to:
```
https://jukebox.devnano.me
```

Users can scan and access from anywhere (not just local network)!

---

## Environment-Specific Setup

### Local Development (192.168.1.28):
```bash
cp .env.development .env
python manage.py runserver 0.0.0.0:8000
```

### Production (jukebox.devnano.me):
```bash
cp .env.production .env
gunicorn backend.wsgi:application --bind 0.0.0.0:8000
```

---

## Testing

### Test local development:
```bash
curl http://192.168.1.28:8000/api/auth/user/
```

### Test production:
```bash
curl https://jukebox.devnano.me/api/auth/user/
```

---

## Troubleshooting

❌ **Error:** `redirect_uri_mismatch`
**Fix:** Make sure you added production URLs to Google Console

❌ **Error:** SSL/HTTPS errors
**Fix:** Ensure SSL certificates are valid and SECURE_PROXY_SSL_HEADER is set

❌ **Error:** "Not secure" warning
**Fix:** Force HTTPS redirect with SECURE_SSL_REDIRECT = True

❌ **Error:** Static files not loading
**Fix:** Run collectstatic and configure web server to serve /static/

