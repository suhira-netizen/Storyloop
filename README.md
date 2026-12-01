# Storyloop

Short vertical drama comics with **living panels**. Watch a series one tap at a time, vote on what happens next, or turn your own idea into a series.

> Early preview. The art is placeholder art for now. AI writing and AI images are the next steps.

## What's in this version

- **Watch**: a home page with series, a page for each series (cast and episodes), and a full-screen vertical player. Tap or swipe to move through panels, and vote at the end of each episode.
- **Living panels**: some panels move gently (rain, flickering lights, a slow camera drift, fireflies) to show the "moving comic" format.
- **Create**: the step-by-step flow for turning a prompt (or several) into a cast, a series plan and episode 1. Until the AI is connected, it shows an example result.

## How the files are organised

| File | What it does |
|---|---|
| `index.html` | The page shell |
| `style.css` | All the styling |
| `data.js` | The sample series, characters and episodes |
| `app.js` | Everything the site does |

No build step is needed. Any free static host works (GitHub Pages, Cloudflare Pages, a static Hugging Face Space).

## Roadmap

1. ✅ Viewer and creator flow with sample series
2. AI writing: prompt → cast → series plan → panel-by-panel script
3. AI images with consistent characters, then living panels
4. Accounts, saved series, reader votes that steer the next episode, teaser videos for TikTok and Reels

## Licence

Open source under the MIT licence.
