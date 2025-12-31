#!/usr/bin/env python3
"""
Helper script to get Spotify refresh token.
Run this after creating your Spotify app and getting Client ID/Secret.
"""

import sys
from spotipy.oauth2 import SpotifyOAuth

def get_refresh_token():
    print("=" * 60)
    print("Spotify Refresh Token Generator")
    print("=" * 60)
    print()
    
    # Get credentials from user
    client_id = input("Enter your Spotify Client ID: ").strip()
    if not client_id:
        print("❌ Client ID is required")
        sys.exit(1)
    
    client_secret = input("Enter your Spotify Client Secret: ").strip()
    if not client_secret:
        print("❌ Client Secret is required")
        sys.exit(1)
    
    redirect_uri = input("Enter redirect URI (default: http://localhost:8000/api/spotify/callback/): ").strip()
    if not redirect_uri:
        redirect_uri = 'http://localhost:8000/api/spotify/callback/'
    
    print()
    print("Setting up Spotify OAuth...")
    
    # Required scopes for the jukebox
    scope = ' '.join([
        'user-read-playback-state',
        'user-modify-playback-state',
        'user-read-currently-playing',
        'streaming',
    ])
    
    try:
        sp_oauth = SpotifyOAuth(
            client_id=client_id,
            client_secret=client_secret,
            redirect_uri=redirect_uri,
            scope=scope
        )
        
        # Get authorization URL
        auth_url = sp_oauth.get_authorize_url()
        
        print()
        print("=" * 60)
        print("STEP 1: Authorize the app")
        print("=" * 60)
        print()
        print("Please visit this URL in your browser:")
        print()
        print(auth_url)
        print()
        print("After authorizing, you'll be redirected to a URL that starts with:")
        print(f"{redirect_uri}?code=...")
        print()
        
        # Get the redirect response
        response = input("Paste the FULL redirect URL here: ").strip()
        
        if not response:
            print("❌ No URL provided")
            sys.exit(1)
        
        print()
        print("Exchanging code for tokens...")
        
        # Extract code and get token
        code = sp_oauth.parse_response_code(response)
        token_info = sp_oauth.get_access_token(code)
        
        refresh_token = token_info['refresh_token']
        
        print()
        print("=" * 60)
        print("✅ SUCCESS! Your credentials:")
        print("=" * 60)
        print()
        print(f"SPOTIPY_CLIENT_ID={client_id}")
        print(f"SPOTIPY_CLIENT_SECRET={client_secret}")
        print(f"SPOTIFY_REFRESH_TOKEN={refresh_token}")
        print()
        print("Add these to your .env file:")
        print("/Users/nano/devnano/jukebox/.env")
        print()
        print("=" * 60)
        
    except Exception as e:
        print()
        print(f"❌ Error: {e}")
        print()
        print("Troubleshooting:")
        print("- Make sure your Client ID and Secret are correct")
        print("- Make sure the redirect URI matches exactly in Spotify app settings")
        print("- Make sure you pasted the complete redirect URL")
        sys.exit(1)

if __name__ == '__main__':
    try:
        get_refresh_token()
    except KeyboardInterrupt:
        print()
        print("Cancelled by user")
        sys.exit(0)

