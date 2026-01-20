# Fullscreen Feature

## Overview

The jukebox app now supports fullscreen mode for an immersive experience with no browser window or controls visible.

## How to Use

### Keyboard Shortcuts

1. **F11** - Toggle fullscreen (universal browser shortcut)
2. **F** key - Toggle fullscreen (custom shortcut, only works when not typing in input fields)

### Button Controls

#### Player Page (`/player`)
- **Floating Action Button (FAB)**: Located in the bottom-right corner
- Click to toggle fullscreen mode
- Icon changes based on state:
  - 🔲 Fullscreen icon: Enter fullscreen
  - ✖️ Exit icon: Exit fullscreen

#### Jukebox Page (`/jukebox`)
- **Toolbar Button**: Located in the top-right, next to token display
- Click to toggle fullscreen mode
- Icon changes based on state

## Technical Details

### Implementation

The fullscreen functionality is implemented using:

1. **Custom Hook**: `useFullscreen.ts`
   - Uses the Fullscreen API
   - Cross-browser compatible (Chrome, Firefox, Safari, Edge)
   - Handles fullscreen state changes
   - Manages keyboard shortcuts

2. **Pages Updated**:
   - `Player.tsx` - FAB button for easy access
   - `Jukebox.tsx` - Toolbar button

### Browser Compatibility

The feature works on:
- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Opera

**Note**: The Fullscreen API requires user interaction (click or keyboard) to work. It cannot be triggered automatically on page load for security reasons.

### Features

- **Automatic State Detection**: Knows when fullscreen is active
- **Keyboard Shortcuts**: F11 or F key
- **Smart Input Detection**: F key shortcut disabled when typing in text fields
- **Visual Feedback**: Button icons change based on fullscreen state
- **Tooltips**: Helpful hints on hover

## Use Cases

### Player Display
Perfect for:
- Mounting a dedicated display for parties/events
- Kiosk mode for public spaces
- Immersive music video experience
- Hiding browser UI for clean presentation

### Jukebox Interface
Great for:
- Focused music selection
- Distraction-free browsing
- Touch-screen devices
- Mobile devices in landscape mode

## Exiting Fullscreen

You can exit fullscreen mode in multiple ways:
1. Press **F11** or **F** key again
2. Click the fullscreen exit button
3. Press **ESC** key (standard browser behavior)

## Notes

- The AppBar (top navigation) in Jukebox page remains visible in fullscreen
- The Player page is optimized for fullscreen viewing
- Fullscreen state persists across the entire application
- The feature is responsive and works on mobile devices (where supported)

