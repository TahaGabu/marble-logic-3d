# CrazyGames Submission Guide — Marble Logic 3D

Upload file: `release/marble-logic-3d-crazygames.zip` (built from `dist/` with `npm run build`)

## 1. "Before you submit" Checklist Status

| Requirement | Status | Notes |
| :--- | :--- | :--- |
| Loads and plays in desktop Chrome within 20 seconds, no errors | Verified | Boots in about 1–2 s and plays through Levels 1–2 with zero console errors. Re-check in the Preview tool after upload. |
| Tested and works on mobile, or marked desktop only | Partly verified | Phone portrait and landscape layouts and touch play checked in emulation. **Not yet tested on a physical phone.** Tick "desktop only" if you skip that. |
| Default language is English | Yes | All UI text is English; `<html lang="en">`. |
| First minute makes clear what to do | Yes | Level 1 shows an animated drag hand with "DRAG BACK & RELEASE", and the first clear is one drag. |
| Someone other than you has tested start to finish | **Pending (you)** | Ask 1–2 people to play all 20 levels through the Preview tool. |
| Original work, not a template or 1:1 clone | **Confirm (you)** | Code is original. No third-party art or audio files; sound is synthesized in code. Uses open-source Three.js and cannon-es (MIT). You make the rights attestation. |

## 2. Submission Flow Notes

- **Progress Save:** select **"Yes, using the Data Module from the CrazyGames SDK"**. The game saves progress via `SDK.data` (with `localStorage` fallback).
- **Build size:** about 160 KB gzipped, 5 files, relative paths only.
- **Engine:** Custom HTML5 / WebGL (Three.js + cannon-es + TypeScript + Vite).
- **SDK:** v3 loaded synchronously in `<head>` so it is ready before the game starts.

## 3. Storefront Metadata (Copy-Paste)

- **Title:** `Marble Logic 3D`
- **Short Description:**
  > Drag, aim, and launch your marble through 20 tactile 3D physics puzzles! Smash glass walls, bend trajectories with magnets, warp through portals, and unlock vibrant skins.
- **Full Description:**
  > **Marble Logic 3D** is a fast, tactile 3D physics puzzle game built for instant play. Drag back and release to launch your glowing marble into the goal vortex across 20 hand-crafted levels.
  >
  > Master new physics mechanics as you progress:
  > - **Destructible Glass Walls:** Smash through crystal barriers with high-velocity shots.
  > - **Magnetic Fields:** Curve your trajectory around corners with attractors and repulsors.
  > - **Teleportation Portals:** Warp across walls while keeping your momentum.
  > - **Anti-Gravity Zones & Bounce Pads:** Float and turbo-boost into trick shots.
  >
  > Earn coins, build win streaks, claim daily bonuses, and unlock custom marble skins and arena themes in the in-game shop!
- **Primary Tags:** `3D`, `Physics`, `Puzzle`, `Logic`, `Casual`, `Mouse`
- **Controls:**
  - **Mouse / Touch:** Click or touch and drag back to aim, release to launch.
  - **Keyboard:** `WASD` or `Arrow Keys` to aim and adjust power, `Space` to launch, `R` to reset the level, `M` to mute or unmute.
- **Content Rating:** PEGI 12 compliant (family-friendly abstract 3D physics puzzle).

## 4. Technical Compliance

- [x] **Direct gameplay entry:** Boots straight into Level 1 with a diegetic tutorial (0 clicks).
- [x] **SDK v3 lifecycle:** `loadingStart` / `loadingStop` around loading; `gameplayStart` / `gameplayStop` on level start, level complete, fail, shop, and level select. Focus changes do not trigger them (the platform handles those).
- [x] **Celebrations:** `happytime()` only on every 5th level milestone, per SDK guidance.
- [x] **Ads:** Only CrazyGames SDK ads. Midgame ad on "Next Level"; rewarded ads for Hint, Undo, Skip, Extra Shots, and 2× Coins. If an ad fails to load, the game continues without waiting.
- [x] **Audio:** In-game mute toggle; audio auto-mutes during ads and when the tab or window loses focus; the platform `muteAudio` setting takes priority over the in-game toggle.
- [x] **AdBlock-safe:** Runs normally if the SDK is blocked (rewards fall back to free for offline testing).
- [x] **No custom fullscreen button**, no external links, no branding.
- [x] **Relative paths only** for internal assets (Vite `base: './'`).
- [x] **Responsive:** Camera fits the whole board on any aspect ratio, including phone portrait.
