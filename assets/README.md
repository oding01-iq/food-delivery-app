# Assets

Placeholder folder. Before the first store build, add real artwork here and
re-enable the matching keys in `app.config.ts`:

| File | Size | Used by |
|---|---|---|
| `icon.png` | 1024×1024, no transparency | iOS icon + Android legacy icon |
| `adaptive-icon.png` | 1024×1024, foreground only | Android adaptive icon |
| `splash.png` | 1284×2778 | splash screen |
| `notification-icon.png` | 96×96, white on transparent | Android push notifications |

The config deliberately does **not** reference these files yet: pointing Expo at
missing assets breaks `expo prebuild` and EAS builds. Expo falls back to its
default icon until the files exist.
