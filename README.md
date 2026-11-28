# 🥷🎧 Sneaky Audio Player 🎧🥷

A tiny browser extension that finds the audio files on a web page and plays them one after another, all by itself.

Open a page full of audio clips, click **Play**, and let it run. No clicking each player one by one.

*Created by SY.*

---

## Table of contents

1. [What it does](#what-it-does)
2. [The menu](#the-menu)
3. [Quick start](#quick-start)
4. [How it works](#how-it-works)
5. [What it can be used for](#what-it-can-be-used-for)
6. [Installation](#installation)
7. [Privacy and permissions](#privacy-and-permissions)
8. [Limitations and troubleshooting](#limitations-and-troubleshooting)
9. [What is inside the extension](#what-is-inside-the-extension)
10. [How it was made](#how-it-was-made)
11. [Compatibility](#compatibility)
12. [License](#license)

---

## What it does

Sneaky Audio Player scans the page you are on for audio files and builds a playlist from them, in the order they appear on the page. It then plays them one by one: when a file ends, the next one starts. When the last one ends, it stops (unless you turned on repeat).

It is small, fast, and does nothing until you open its menu.

## The menu

Click the extension's icon in your browser toolbar (the ninja wearing white headphones) to open the menu. It has four buttons:

| Button | What it does |
|---|---|
| **Play / Pause** | Starts playing the first audio file found on the page. Click again to pause, and again to resume. |
| **Repeat** | Click to cycle through three modes: **no repeat** (default), **page** (repeat the whole playlist on page), and **one** (repeat the current file over and over). |
| **Shuffle** | Turns random order on or off. Turning it on while playing keeps the current track and shuffles the rest. |
| **Stop Sneaky** | Stops everything and clears the playlist. The next Play starts again from the first file. |

Buttons that are switched on (playing, repeat on, shuffle on) get a thin teal outline so you can tell at a glance.

Under the buttons is a small status line. It shows things like `3/12 · track-name.mp3` while playing, or a short message if something is wrong.

## Quick start

1. Open a web page that has audio on it.
2. Click the Sneaky Audio Player icon.
3. Click **Play / Pause**.
4. (Optional) Set **Repeat** or **Shuffle**.
5. Close the menu. The audio keeps playing. To control it again, click the icon again.
6. Click **Stop Sneaky** when you are done, or just close the tab.

## How it works

When you open the menu, the extension places a small script into the current tab. That script:

1. **Searches the page** for audio. It looks at `<audio>` players and at links that point to audio files (`.mp3`, `.wav`, `.ogg`, `.oga`, `.opus`, `.m4a`, `.aac`, `.flac`, `.weba`).
2. **Builds a playlist** in the order the items appear on the page, with no duplicates.
3. **Plays the files one at a time** and moves to the next when one finishes.
4. **Skips files that fail** to load, such as broken links or formats your browser can't play.
5. **Re-scans the page** when the playlist ends in repeat-page mode, so audio added to the page meanwhile is picked up.

The menu is only a remote control. The audio plays inside the page itself, which is why:

- it keeps playing after you close the menu, and
- it **stops automatically when you close or reload the tab**.

Nothing runs in the background, and nothing runs on a page until you open the menu on it.

## What it can be used for

- Listening to a whole page of podcast episodes, lectures or recordings without clicking each one.
- Previewing sample packs, sound effects or music demos on a download page.
- Playing through language-learning pages with many pronunciation clips.
- Reviewing a musician's or sound designer's portfolio page.
- Checking all the audio on a page you are building or testing.

Please only play audio you have the right to listen to.

## Installation

### Google Chrome (and Chromium browsers such as Edge, Brave, Opera)

1. Unzip the extension so you have a folder containing `manifest.json`.
2. Go to `chrome://extensions` (Edge: `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the folder.
5. Click the puzzle-piece icon in the toolbar and **pin** Sneaky Audio Player for easy access to menu.

After you change any file, press the reload arrow on the extension's card.

### Mozilla Firefox

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...** and choose the `manifest.json` file.

A temporary add-on is removed when Firefox restarts. For a permanent install, the extension has to be signed through [addons.mozilla.org](https://addons.mozilla.org) (an unlisted submission is enough for personal use).

## Privacy and permissions

- **Collects no data.** No analytics, no tracking, no accounts.
- **Makes no network requests of its own.** The only traffic is the browser loading the audio files from the page itself.
- **Stores nothing.** Your settings live only in the open tab and are forgotten when it closes.

The extension asks for just two permissions:

| Permission | Why |
|---|---|
| `activeTab` | Lets it work on the page you are looking at, only after you click its icon. It cannot read your other tabs or pages in the background. |
| `scripting` | Lets it place its small script into that one page. |

## Limitations and troubleshooting

**"Click the page once to allow sound"**
Browsers block pages from making sound until you interact with them. Click anywhere on the page once and playback starts.

**"No audio files found on this page"**
The page has no `<audio>` players or direct links to audio files. Sites like YouTube or Spotify stream through their own players and are not detected.

**"Cannot run on this page"**
Browsers don't let extensions run on their own internal pages (such as `chrome://` pages), the Chrome Web Store, or the PDF viewer. Try a normal website.

**Some tracks are skipped**
The file may be missing, in a format your browser can't play, or blocked by the website's security rules. Sneaky skips it and moves on.

**Good to know**
- It searches the **current page only**, not every page of a website.
- Audio inside embedded frames (iframes) is not detected.
- Audio created by a page's own scripts and never placed in the page may not be found.
- Settings (repeat, shuffle) reset when the tab is closed or reloaded.

## What is inside the extension

```
sneaky-audio-player/
├── manifest.json   Extension description and permissions
├── popup.html      The menu (layout and styling)
├── popup.js        Menu buttons: sends commands to the page
├── content.js      The player: finds audio and plays it
├── icons/          Toolbar icons (16, 32, 48, 128 px)
└── README.md       This file
```

The whole extension is about 30 KB.

## How it was made

- **Plain HTML, CSS and JavaScript.** No frameworks, no libraries, no build step, so it stays small and fast.
- **Manifest V3**, the current standard for browser extensions, supported by Chrome and Firefox.
- **No background process.** The player lives inside the page, so closing the tab stops the audio and nothing wastes memory.
- **Injected on demand.** The player script is added only when you open the menu, so it never slows down pages you didn't use it on.
- **Icon.** Built from the 🥷 ninja and 🎧 headphones emoji, with the headphones recolored white, on a light cyan rounded square.
- **Design.** The menu layout and colors follow the author's own mockup: light blue background, four white buttons, rem-based sizes so it adapts to different screens and zoom levels.
- **Development.** Designed by SY and built with the help of Claude, an AI assistant made by Anthropic.

## Compatibility

| Browser | Minimum version |
|---|---|
| Google Chrome (and Chromium-based browsers) | 102 |
| Mozilla Firefox | 109 |

It is designed to work on the latest versions of both.

## License

© SY. All rights reserved.
