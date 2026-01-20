# YouTube API Keys Configuration

## Overview

Your jukebox now has **3 YouTube API keys** configured with automatic cascading failover. When one key hits its daily quota limit, the system automatically switches to the next available key.

## Current Configuration

### Keys Configured:
1. **Primary Key**: `AIzaSyA6bibQC8aFDu9rMbOqs823kBgoJQtrWn0`
2. **Secondary Key**: `AIzaSyAWmOcUGGvD78ThbpzYLPJkma-2o8cf9Yg`
3. **Tertiary Key**: `AIzaSyCrB_o9cQnosx-uFJG4ntgIM-Dl93eeWbM`

### Total Daily Quota:
- **Per Key**: 10,000 units (~99 searches)
- **Total Combined**: 30,000 units (~297 searches per day)
- **Effective Capacity**: ~30 people doing 10 searches each per day

## How It Works

### Automatic Failover
The system uses a **cascading failover** mechanism:

1. **Start**: Uses the primary key
2. **Quota Hit**: When primary key quota is exceeded (403 error)
3. **Switch**: Automatically switches to secondary key
4. **Retry**: Retries the failed request with the new key
5. **Continue**: If secondary hits quota, switches to tertiary
6. **Exhausted**: Only fails when all 3 keys are exhausted

### Smart Retry Logic
- Detects `quotaExceeded` errors automatically
- Switches keys seamlessly without user intervention
- Logs all key switches for monitoring
- Retries failed requests with the next available key

## Monitoring

### Health Check Endpoint
Check the current status at: `http://localhost:8000/api/health/`

Response includes:
```json
{
    "status": "healthy",
    "youtube_available": true,
    "youtube_total_keys": 3,
    "youtube_current_key": "primary"
}
```

### Key Status Values:
- `youtube_total_keys`: Number of keys configured (should be 3)
- `youtube_current_key`: Which key is currently active
  - `"primary"` - Using first key
  - `"secondary"` - Using second key (primary exhausted)
  - `"tertiary"` - Using third key (first two exhausted)

### Backend Logs
Monitor key switches in the Django logs:
```
INFO: YouTube primary client initialized successfully
INFO: YouTube secondary client initialized successfully
INFO: YouTube tertiary client initialized successfully
INFO: Total YouTube API keys available: 3
WARNING: YouTube API quota exceeded, switched to secondary key
WARNING: YouTube API quota exceeded, switched to tertiary key
ERROR: YouTube API quota exceeded on all available keys
```

## Usage Scenarios

### Light Usage (< 99 searches/day)
- Only uses primary key
- Secondary and tertiary remain as backup

### Medium Usage (99-198 searches/day)
- Uses primary until exhausted
- Automatically switches to secondary
- Tertiary remains as backup

### Heavy Usage (198-297 searches/day)
- Uses all three keys throughout the day
- Provides maximum capacity

### Peak Events
For large parties with 30+ people:
- Consider requesting quota increase from Google
- Or implement search result caching
- Or encourage users to share playlists

## Quota Reset

All quotas reset daily at **midnight Pacific Time (PST/PDT)**.

After reset:
- System automatically reverts to primary key on next restart
- All three keys have full quota again
- No manual intervention needed

## Best Practices

### 1. Monitor Usage
Check the health endpoint periodically to see which key is active:
```bash
curl http://localhost:8000/api/health/
```

### 2. Check Google Console
Monitor actual usage in Google Cloud Console:
- [Primary Key Quota](https://console.cloud.google.com/apis/api/youtube.googleapis.com/quotas)
- Check each project separately if keys are from different projects

### 3. Request Quota Increase
For sustained high usage:
1. Go to Google Cloud Console
2. Navigate to YouTube Data API v3 → Quotas
3. Request increase to 50,000-100,000 units per key
4. Explain use case: "Community jukebox for events"
5. Usually approved within 1-2 days

### 4. Implement Caching (Future Enhancement)
Consider caching popular search results:
- Cache for 24 hours
- Could reduce API calls by 50-70%
- Especially useful for popular songs

## Configuration Files

### Environment Variables (.env)
```bash
YOUTUBE_API_KEY=AIzaSyA6bibQC8aFDu9rMbOqs823kBgoJQtrWn0
YOUTUBE_API_KEY_SECONDARY=AIzaSyAWmOcUGGvD78ThbpzYLPJkma-2o8cf9Yg
YOUTUBE_API_KEY_TERTIARY=AIzaSyCrB_o9cQnosx-uFJG4ntgIM-Dl93eeWbM
```

### Settings (backend/settings.py)
```python
YOUTUBE_API_KEY = config('YOUTUBE_API_KEY', default='')
YOUTUBE_API_KEY_SECONDARY = config('YOUTUBE_API_KEY_SECONDARY', default='')
YOUTUBE_API_KEY_TERTIARY = config('YOUTUBE_API_KEY_TERTIARY', default='')
```

### Service (jukebox/services/youtube.py)
- Initializes all available keys at startup
- Maintains list of clients
- Tracks current active key index
- Handles automatic failover

## Troubleshooting

### Issue: "YouTube API quota exceeded on all available keys"
**Solution**:
- Wait until midnight PT for quota reset
- Request quota increase from Google
- Implement caching to reduce API calls

### Issue: Health check shows fewer than 3 keys
**Solution**:
- Check .env file has all three keys
- Verify no typos in key values
- Restart backend: `python manage.py runserver`
- Check logs for initialization errors

### Issue: Keys not switching automatically
**Solution**:
- Check backend logs for errors
- Verify all keys are valid in Google Cloud Console
- Ensure keys have YouTube Data API v3 enabled
- Test each key individually

### Issue: One key is invalid
**Solution**:
- System will skip invalid keys
- Will use remaining valid keys
- Check Google Cloud Console for key status
- Regenerate key if needed

## Adding More Keys (Future)

To add a 4th, 5th, etc. key:

1. Add to `.env`:
   ```bash
   YOUTUBE_API_KEY_QUATERNARY=your_key_here
   ```

2. Add to `backend/settings.py`:
   ```python
   YOUTUBE_API_KEY_QUATERNARY = config('YOUTUBE_API_KEY_QUATERNARY', default='')
   ```

3. Update `youtube.py` `_initialize_client()`:
   ```python
   quaternary_key = settings.YOUTUBE_API_KEY_QUATERNARY
   if quaternary_key:
       quaternary_client = build('youtube', 'v3', developerKey=quaternary_key)
       self.clients.append(quaternary_client)
       logger.info("YouTube quaternary client initialized successfully")
   ```

4. Restart backend

## Security Notes

⚠️ **Important**:
- Never commit `.env` file to git
- Keep API keys confidential
- Restrict keys in Google Cloud Console
- Use different keys for dev/production if possible
- Rotate keys periodically for security

## Summary

✅ **3 YouTube API keys configured**
✅ **Automatic cascading failover**
✅ **~297 searches per day capacity**
✅ **Zero-downtime key switching**
✅ **Comprehensive monitoring**
✅ **Production-ready setup**

Your jukebox is now ready to handle large events with triple the API capacity! 🎉🎵

