# Asset & Personalization Guide — A World Made For You

Welcome! This guide explains how to personalize **A World Made For You** for **Ayomi Kemisola**—where to drop your real videos, photographs, and voice recordings, and how to edit every message without needing to touch any complex code.

---

## Quick Overview: The Only Two Places You Need to Edit

1. **Text, captions, letters, puzzles, and companion facts:**
   Open [`src/config/content.ts`](./src/config/content.ts) in any text editor and edit the clearly labeled sections.
2. **Media files (videos, photos, voice notes, music):**
   Place your files into the folders inside [`public/media/`](./public/media/) using the filenames listed below (or update the filenames inside `src/config/content.ts`).

> **Important:** The website is designed to look intentional and magical even before you add your real media files. Any missing video, photo, or voice note gracefully shows a styled celestial placeholder or built-in fallback—nothing will break or show ugly error boxes.

---

## Folder Map & Required / Optional Assets

```text
public/media/
├── videos/
│   ├── intro-surprise.mp4            # Stage 2: First video card (your existing video asset)
│   ├── intro-surprise-poster.jpg     # Optional: Cover frame shown before Stage 2 plays
│   ├── birthday-message.mp4          # Stage 3: Your personal recorded birthday video
│   └── birthday-message-poster.jpg   # Optional: Cover frame shown before Stage 3 plays
├── photos/
│   ├── ayomi-01.jpg                  # All 13 real portraits already loaded into the 3D album
│   ├── ...                           # and 21-tile 3D Photo Heart Mosaic!
│   └── ayomi-13.jpg
├── playlist/
│   ├── revival.jpg                   # Installed! HD square covers for Ayomi's Top 5 songs
│   ├── prayer-no-dey-kill.jpg
│   ├── reckless-lover.jpg
│   ├── rahama-live.jpg
│   └── judah-live.jpg
└── audio/
    ├── playlist/                     # Optional: Drop local .mp3 clips here to override YouTube embeds
    ├── memories/
    │   ├── memory-01.mp3             # Optional: Your recorded voice for album spreads
    │   └── memory-02.mp3
    ├── letters/
    │   ├── letter-birthday.mp3       # Optional: Your voice reading Dream Room letters
    │   ├── letter-quiet-days.mp3
    │   └── letter-locked.mp3
    ├── music-boxes/
    │   ├── melody-01.mp3             # Optional: Audio surprises for Dream Room music boxes
    │   └── melody-02.mp3             # (Built-in celesta lullaby plays if omitted)
    └── special/
        ├── countdown-sound.mp4       # Installed! Act 1 beat-synced "3, 2, 1!" countdown audio
        ├── background-song.mp4       # Installed! Romantic soundtrack playing right after the intro
        ├── garden-wish.mp3           # Optional: Voice note revealed after blowing out candles
        ├── final-promise.mp3         # Optional: Your recorded voice for the Final Promise letter
        └── ambient-starlight.mp3     # Optional: Soft ambient background loop
```

---

## Recommended Formats & File Sizes (Mobile-Friendly)

Keeping files lightweight ensures the universe loads swiftly on smartphones and slower mobile data connections.

| Media Type | Recommended Format | Ideal Dimensions / Bitrate | Target File Size |
|---|---|---|---|
| **Videos** (`videos/`) | `.mp4` (H.264 video + AAC audio, `faststart` enabled) | 1080p (`1920×1080`) or 720p (`1280×720`) | Under 25–40 MB each |
| **Video Posters** (`videos/`) | `.jpg` or `.webp` | Same aspect ratio as video (`1280×720`) | Under 200 KB |
| **Photographs** (`photos/`) | `.webp` or `.jpg` | Longest side `1200–1600px` | 150 KB – 600 KB each |
| **Voice Recordings** (`audio/`) | `.mp3` or `.m4a` (AAC) | 128 kbps mono or stereo | Under 2–5 MB each |
| **Music Box Clips** (`audio/music-boxes/`) | `.mp3` | 128–192 kbps | Under 5 MB each |

### Tips for Recording & Preparing Media
- **Phone videos (iPhone/Android):** Phone cameras often shoot `.mov` or HEVC (`.h265`). Converting to standard H.264 `.mp4` (using HandBrake, FFmpeg, or any standard converter) guarantees playback on every browser including Safari, Chrome, and Windows/Android devices.
- **Voice notes:** Standard iPhone Voice Memos (`.m4a`) work directly in modern browsers, or convert to `.mp3` for universal compatibility.
- **Photos:** Portrait, landscape, and square photos all work gracefully—the gallery frame adapts cleanly without awkward cropping.

---

## How to Replace Placeholders Step-by-Step

### 1. Replace the Two Introductory Videos (Stages 2 & 3)
1. Copy your existing surprise video to `public/media/videos/intro-surprise.mp4`.
2. Copy your recorded personal birthday video to `public/media/videos/birthday-message.mp4`.
3. *(Optional)* Add matching poster images (`intro-surprise-poster.jpg` and `birthday-message-poster.jpg`).
4. In `src/config/content.ts`, find `videos.firstVideo` and `videos.personalBirthdayVideo` and customize their `title`, `subtitle`, and `transitionMessage` if desired.

### 2. Add Your Real Photographs & Captions (Destination A: Memory Island)
1. Drop your photos into `public/media/photos/` (e.g., `memory-01.jpg`, `memory-02.jpg`).
2. Open `src/config/content.ts` and locate `memories`.
3. For each item:
   - Update `title`, `dateLabel` (e.g., `"October 2025"` or `"One unforgettable afternoon"`), `caption`, and `imageSrc`.
   - Optionally add `recordedAudioSrc` (e.g., `"/media/audio/memories/memory-01.mp3"`).
   - Set `isPlaceholder: false`.
4. To **add more memories**, copy any existing object in the `memories` array, give it a unique `id` (e.g., `"memory-07"`), and paste it into the list.

### 3. Customize Reasons You Love Her (Destination B: Heart Observatory)
1. Open `src/config/content.ts` and locate `observatoryStars`.
2. Edit each star's `title`, `message`, and `category` (`"reason"`, `"compliment"`, `"memory"`, or `"promise"`).
3. You can add as many stars as you like—the observatory automatically places heart-constellation stars cleanly around the glowing heart pattern.

### 4. Customize the Birthday Garden Wish (Destination C)
1. Open `src/config/content.ts` and locate `birthdayGarden`.
2. Edit `wishPrompt`, `postWishTitle`, `postWishMessage`, `candleCount`, and optional `recordedAudioSrc`.

### 5. Write Your Real Letters & Music Boxes (Destination D: Dream Room)
1. Open `src/config/content.ts` and locate `dreamRoom.letters`.
2. Replace `paragraphs` with your own heartfelt words (each string in the array becomes a gently revealed paragraph).
3. Add optional voice recordings in `public/media/audio/letters/` and link them via `recordedAudioSrc`.
4. Customize `dreamRoom.musicBoxes` with titles, notes, and optional `.mp3` files in `public/media/audio/music-boxes/`.

### 6. Personalize Locked Puzzles & Secret Surprises
1. Open `src/config/content.ts` and locate `unlockPuzzles` and `secretDiscoveries`.
2. For each puzzle, replace `question`, `acceptedAnswers` (list all valid spellings/variations—matching is case-insensitive and ignores punctuation), and `hint` (used by Bobo's Little Messenger if she asks for help).

### 7. Write Your Final Promise (Destination E: Our Tomorrow)
1. Open `src/config/content.ts` and locate `ourTomorrow`.
2. Edit `pathwayReflections` (3 short quiet lines as she walks the starlight path), `promiseLetter.paragraphs`, `birthdayWish`, `closingSignature`, and optional `recordedAudioSrc`.

### 8. Personalize Bobo's Little Messenger (AI Companion)
1. Open `src/config/content.ts` and locate `companion`.
2. Update `companion.knowledgeFacts` with true facts you want the companion to know (e.g., her favorite color, cute approved nicknames, gentle hints about memories).
   - **Rule:** Never expect the companion to guess memories you didn't list—it is intentionally locked down so it will only ever speak from what you write here.
3. *(Optional)* To connect a live AI model, copy `.env.example` to `.env.local` and add your server-side API key (`AI_API_KEY`). If left blank, the built-in curated companion works automatically with zero setup.

---

## Optional AI & Narration Environment Setup

Copy `.env.example` to `.env.local` (never commit `.env.local` to git):

- **Without any API keys:** Everything works out of the box—Bobo's Little Messenger uses its curated context-aware dialogue engine, and AI Narration uses browser speech synthesis cleanly alongside your recorded voice files.
- **With an AI Companion key:** Set `AI_PROVIDER` (`gemini` or `openai`) and `AI_API_KEY` in `.env.local` for dynamic, grounded replies.
- **With an AI Narration (TTS) key:** Set `TTS_PROVIDER` (`openai`) and `TTS_API_KEY` in `.env.local` for studio-quality AI narration (note: voice cloning is intentionally not enabled).
