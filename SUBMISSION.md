# CrazyGames Submission Guide — Marble Logic 3D

Ready-to-upload details for the CrazyGames Developer Portal (`https://developer.crazygames.com`).

## 1. Upload Package
- **Build File:** `release/marble-logic-3d-crazygames.zip` (generated from `dist/`)
- **Initial Download Size:** ~613 KB uncompressed (~160 KB gzipped) — well under the 50 MB limit (and under the 20 MB mobile homepage threshold)
- **File Count:** 5 files (limit: 1,500)
- **Engine:** Custom HTML5 / WebGL (Three.js + cannon-es + TypeScript + Vite)

## 2. Storefront Metadata (Copy-Paste)
- **Title:** `Marble Logic 3D`
- **Short Description:**
  > Drag, aim, and launch your marble through 20 tactile 3D physics puzzles! Smash glass walls, bend trajectories with magnets, warp through portals, and unlock vibrant skins.
- **Full Description:**
  > **Marble Logic 3D** is a fast, tactile 3D physics puzzle game built for instant play. Drag back and release to launch your glowing marble into the goal vortex across 20 hand-crafted levels.
  >
  > Master new physics mechanics as you progress:
  > - **Destructible Glass Walls:** Smash through crystal barriers with high-velocity shots.
  > - **Magnetic Fields:** Curve your trajectory around corners with attractors and repulsors.
  > - **Teleportation Portals:** Warp across walls while preserving your momentum.
  > - **Anti-Gravity Zones & Bounce Pads:** Float and turbo-boost into trick shots.
  >
  > Earn coins, build win streaks, claim daily bonuses, and unlock custom marble skins and arena themes in the in-game shop!
- **Primary Tags:** `3D`, `Physics`, `Puzzle`, `Logic`, `Casual`, `Mouse`
- **Controls:**
  - **Mouse / Touch:** Click or touch and drag back to aim, release to launch.
  - **Keyboard:** `WASD` or `Arrow Keys` to aim/adjust power, `Space` to launch, `R` to reset level, `M` to mute/unmute.
- **Content Rating:** PEGI 12 compliant (family-friendly abstract 3D physics puzzle).

## 3. Compliance Verification
- [x] **Direct-to-Gameplay Entry:** Boots directly into Level 1 with a diegetic hand tutorial (0 clicks to play).
- [x] **CrazyGames SDK v3 Integrated:** `loadingStart`, `loadingStop`, `gameplayStart`, `gameplayStop`, `happytime`, `requestAd('midgame' | 'rewarded')`, `SDK.data` cloud saves, `SDK.user` silent detection, and `SDK.game.settings.muteAudio` platform audio sync.
- [x] **Ad Exclusivity:** Only CrazyGames SDK ads are used; no external ad networks or external links.
- [x] **No Custom Fullscreen Button:** Uses CrazyGames' native frame controls.
- [x] **Audio Controls:** In-game mute toggle + automatic mute during ads, tab blur, and platform mute changes.
- [x] **Relative Paths Only:** Built with Vite `base: './'`.
