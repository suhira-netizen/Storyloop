# Storyloop

Cinematic AI micro-dramas you watch in minutes and steer with your vote. Viewers binge short vertical episodes with moving art and narration. Creators turn their own ideas into series in the Creator Studio.

> Early preview. Sample series use placeholder art; the AI image, video and voice connections come next.

## What's in this version

- **Watch mode:** episodes play by themselves with narration (narrator and character voices), slow cinematic camera moves and living effects.
- **Read mode:** tap through panels at your own pace.
- **Reader votes** at the end of every episode.
- **Creator Studio:** prompt → cast → series plan → episode, for illustrated, animated or both. Shows the exact prompt sent to the image AI for every panel.
- The player can already show real AI images and video clips (`media` on a panel in `data.js`) and pre-recorded voice files (`audio` on a line).

## Design system

`design-system.json` is the official Storyloop design system and visual generation standard. The site reads it on load for colours, fonts, bubbles and genre lighting, and the Studio uses its `promptTemplate` and `negativePrompt` for every panel. `style-1.jpg` to `style-3.jpg` are the master style reference (style only, not a cast).

## Files

| File | What it does |
|---|---|
| `index.html` | The page shell |
| `style.css` | Styling (defaults match design-system.json) |
| `app.js` | Everything the site does |
| `data.js` | Sample series, characters and episodes |
| `design-system.json` | The design system |
| `style-1.jpg`, `style-2.jpg`, `style-3.jpg` | Style reference images |

## Roadmap

1. ✅ Player (watch and read), votes, Studio flow, design system
2. AI writing: prompt → cast → series plan → panel scripts
3. AI images with locked characters, then AI video for living panels and animated scenes
4. AI voices per character
5. Accounts, Creator plan payments, coins, teaser exports for TikTok and Reels

## Licence

MIT
