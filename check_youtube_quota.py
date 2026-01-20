#!/usr/bin/env python3
"""
Quick script to check YouTube API quota status.
"""

import os
import sys
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from decouple import config

# Colors for terminal output
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

def test_api_key(key_name, api_key):
    """Test if an API key is working by making a simple quota=1 request."""
    if not api_key:
        return None, "Not configured"

    try:
        # Build YouTube client
        youtube = build('youtube', 'v3', developerKey=api_key)

        # Make a very simple request (costs only 1 quota unit)
        response = youtube.videos().list(
            part='id',
            id='dQw4w9WgXcQ',  # Rick Roll video - guaranteed to exist
            maxResults=1
        ).execute()

        return True, "✅ Working"
    except HttpError as e:
        if 'quotaExceeded' in str(e) or e.resp.status == 403:
            return False, "❌ Quota Exceeded"
        else:
            return False, f"❌ Error: {e.resp.status}"
    except Exception as e:
        return False, f"❌ Error: {str(e)[:50]}"

def main():
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}YouTube API Quota Status Check{RESET}")
    print(f"{BLUE}{'='*60}{RESET}\n")

    # Load API keys from environment
    keys = {
        'Primary':     config('YOUTUBE_API_KEY', default=''),
        'Secondary':   config('YOUTUBE_API_KEY_SECONDARY', default=''),
        'Tertiary':    config('YOUTUBE_API_KEY_TERTIARY', default=''),
        'Quaternary':  config('YOUTUBE_API_KEY_QUATERNARY', default=''),
        'Quinary':     config('YOUTUBE_API_KEY_QUINARY', default=''),
    }

    working_keys = 0
    exhausted_keys = 0
    unconfigured_keys = 0

    for key_name, api_key in keys.items():
        status, message = test_api_key(key_name, api_key)

        if status is None:
            print(f"{key_name:12} {YELLOW}{message}{RESET}")
            unconfigured_keys += 1
        elif status:
            print(f"{key_name:12} {GREEN}{message}{RESET}")
            working_keys += 1
        else:
            print(f"{key_name:12} {RED}{message}{RESET}")
            if "Quota Exceeded" in message:
                exhausted_keys += 1

    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"Summary:")
    print(f"  {GREEN}✅ Working Keys:      {working_keys}{RESET}")
    print(f"  {RED}❌ Exhausted Keys:    {exhausted_keys}{RESET}")
    print(f"  {YELLOW}⚠️  Unconfigured Keys: {unconfigured_keys}{RESET}")
    print(f"{BLUE}{'='*60}{RESET}\n")

    if exhausted_keys > 0:
        print(f"{YELLOW}Note: Quotas reset at midnight Pacific Time (PST/PDT){RESET}")
        print(f"{YELLOW}Add more keys or request quota increase in Google Cloud Console{RESET}\n")

    if working_keys > 0:
        print(f"{GREEN}Good news! You have {working_keys} working key(s).{RESET}\n")
    elif exhausted_keys == len([k for k in keys.values() if k]):
        print(f"{RED}All configured keys are exhausted. Wait for quota reset or add new keys.{RESET}\n")

if __name__ == '__main__':
    main()

