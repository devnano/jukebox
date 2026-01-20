#!/bin/bash

DOMAIN="jukebox.devnano.me"
CHECK_INTERVAL=30  # Check every 30 seconds (you can adjust this)

echo "🎵 Monitoring DNS for: $DOMAIN"
echo "Checking every $CHECK_INTERVAL seconds..."
echo "Press Ctrl+C to stop"
echo ""

# Get initial value
PREVIOUS=$(dig +short "$DOMAIN" A | sort)
if [ -z "$PREVIOUS" ]; then
    PREVIOUS="(no DNS record found)"
fi

echo "Current DNS value:"
echo "$PREVIOUS"
echo "---"
echo ""

while true; do
    sleep $CHECK_INTERVAL

    CURRENT=$(dig +short "$DOMAIN" A | sort)
    if [ -z "$CURRENT" ]; then
        CURRENT="(no DNS record found)"
    fi

    if [ "$CURRENT" != "$PREVIOUS" ]; then
        echo "🚨 DNS CHANGE DETECTED at $(date)"
        echo ""
        echo "Previous value:"
        echo "$PREVIOUS"
        echo ""
        echo "New value:"
        echo "$CURRENT"
        echo "================================"
        echo ""

        # macOS notification
        osascript -e "display notification \"$CURRENT\" with title \"DNS Changed: jukebox.devnano.me\""

        PREVIOUS="$CURRENT"
    else
        echo "$(date '+%H:%M:%S'): No change - still: $CURRENT"
    fi
done

