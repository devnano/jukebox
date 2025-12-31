# Google OAuth Configuration

## Your Project Details
- **Project ID**: jukebox-482917
- **Client ID**: your-google-client-id.apps.googleusercontent.com

## Configure in Google Cloud Console

Go to: https://console.cloud.google.com/apis/credentials

Click on your OAuth 2.0 Client ID and add these URLs:

### ✅ Authorized JavaScript Origins
These are the domains where your app runs:

```
http://localhost:8000
http://localhost:3000
http://jukebox.devnano.me:8000
http://jukebox.devnano.me:3000
http://192.168.1.28:8000
http://192.168.1.28:3000
```

### ✅ Authorized Redirect URIs
**IMPORTANT**: These must be BACKEND URLs (port 8000), not frontend URLs!

The OAuth callback is handled by Django, not React.

```
http://localhost:8000/accounts/google/login/callback/
http://jukebox.devnano.me:8000/accounts/google/login/callback/
http://192.168.1.28:8000/accounts/google/login/callback/
```

## How OAuth Flow Works

1. User clicks "Login with Google" on frontend (port 3000)
2. Frontend redirects to: `http://jukebox.devnano.me:8000/accounts/google/login/`
3. Django redirects to Google OAuth page
4. User authorizes the app on Google
5. **Google redirects back to**: `http://jukebox.devnano.me:8000/accounts/google/login/callback/` ← BACKEND!
6. Django processes the OAuth callback and creates session
7. Django redirects user back to frontend

## Verify Your Configuration

Check the current callback URL for your domain:

```bash
# For localhost
curl http://localhost:8000/ | jq .oauth_callback

# For custom domain
curl http://jukebox.devnano.me:8000/ | jq .oauth_callback
```

This will show you the exact redirect URI to add to Google Cloud Console.

## Troubleshooting

### Error: "redirect_uri_mismatch"
- Make sure you added the BACKEND URL (port 8000), not frontend (port 3000)
- Make sure the URL ends with `/accounts/google/login/callback/`
- Make sure there are no typos or extra spaces

### Error: "Access blocked: Authorization Error"
- Make sure you added the JavaScript origins
- Make sure both frontend (3000) and backend (8000) ports are listed

### Error: "MultipleObjectsReturned"
- This has been fixed - there's now only one SocialApp in the database
- Don't configure OAuth credentials in both settings.py AND database

## Current Status

✅ OAuth credentials stored in database (SocialApp)  
✅ Dynamic URL detection based on request host  
✅ Single SocialApp entry (no duplicates)  
✅ Backend running on 0.0.0.0:8000  
✅ Frontend running on 0.0.0.0:3000  

⚠️ **Action Required**: Add redirect URIs to Google Cloud Console (see above)

