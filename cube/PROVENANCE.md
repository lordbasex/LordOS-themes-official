# Cube: provenance

- **Author:** Federico Pereira (fpereira@iperfex.com), IPERFEX, with the LordOS contributors.
- **License:** MIT, the same as LordOS.
- **Origin:** written for LordOS in 2026-12 (the desktop cube, after LordOS 0.8.10). Its structure (the shell's state, the
  menu bar's menus, the Control Center and the notifications) comes from Flow in this repository, by the same author; the
  pills, the face pager, the reef, the launcher and the glass frames are new.
- **Inspiration, no code or art:** the desktop cube of KDE's KWin ("cube atlantis") and Compiz's cube aquarium, seen only in
  videos and screenshots. Nothing of their source, models or images was read or used.
- **Art:** the stills in `assets/wallpapers/` (Reef at Dusk and Lagoon, 1920 × 1080 and 3840 × 2160, with thumbnails)
  are original art rendered for LordOS by its own procedural reef scene (`tools/cube-wallpaper.mjs` in LordOS); see
  [`assets/wallpapers/CREDITS.md`](assets/wallpapers/CREDITS.md). The living aquarium's fish (Quaternius's "Animated Cute
  Fish Pack", CC0) come with LordOS's cube engine, not with this theme.
- **Shared code:** `components/Menu.jsx`, `ControlCenter.jsx` and `NotificationCenter.jsx` are Flow's, unchanged but for
  this theme's tokens.
- **Screenshots:** `screenshots/dark.png` and `light.png` are taken headless by LordOS's `server/tests/app_scene_headless.sh
  theme_shots_scene` (1920 × 1080 scaled to 1280 × 720, English); `arabic.png` by its `cube_shell_scene` in Arabic; all with a demo identity: no real account, host name or machine shows.
- **Integrity:** every file's size and SHA-256 is in [`catalog.json`](../catalog.json); LordOS refuses a copy that
  doesn't match.
