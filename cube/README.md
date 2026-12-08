# Cube

Desktops on a 3D glass cube with a reef inside. Cube has a shell of its own: three floating glass pills at the top (the
app and its menus; a face pager with one square per desktop; status and the clock), a shell button and an arc of app
bubbles at the bottom, and glass window frames. With Settings → Desktop & Dock → Switch effect → **Cube**, desktops switch
by turning the cube, and ❖⇧↑ turns it freely.

| | |
|---|---|
| LordOS id | `cube` |
| Author | Federico Pereira, IPERFEX (fpereira@iperfex.com) |
| License | MIT ([LICENSE](LICENSE)) |
| Status | Official, in development: not part of a release yet |
| Wallpaper | Its own stills, Reef at Dusk (dark) and Lagoon (light), while the person hasn't chosen one |
| Needs | A LordOS with the desktop cube (`lord.cube`, the SDK's `sdk/cube.js`); the 3D cube needs graphics acceleration |

| Dark | Light |
|---|---|
| ![Dark mode: its own wallpaper, Settings → Appearance and the Calculator](screenshots/dark.png) | ![Light mode: its own wallpaper, Settings → Appearance and the Calculator](screenshots/light.png) |

*Its own wallpaper, Settings → Appearance in front and the Calculator behind, in dark and light mode (headless, demo identity).*

## The cube

The cube is lord-server's: a GPU scene that draws each desktop on a wall of a glass prism (one wall per desktop, and per
full-screen desktop), with an aquarium inside. This theme has no 3D code: it lists `"cube"` in `theme.json` `"supports"`
and LordOS's SDK switches desktops on the cube. Only LordOS's official themes may list it (AGENTS.md, "The desktop
cube"). Without graphics acceleration (a CPU session, a software renderer) desktops switch with a flat effect and Settings
says why; the cube never opens while the screen is recorded or shared, over a system question or the lock screen, nor for
an AI agent's input, and Esc always closes it.

## Building it

This folder is the theme's source, exactly as LordOS builds it. LordOS copies it into `themes/cube/` of its tree
(`tools/themes-sync.mjs`, which checks every file against [`catalog.json`](../catalog.json)) and `npm run build` bundles
it with React, the SDK and the apps; the bundle is then signed with the rest of LordOS's code. Its texts are LordOS's
(`shell.cube.*`, `shell.theme.cube.*` in LordOS's `assets/locales/`, all 35 languages).

See [PROVENANCE.md](PROVENANCE.md) for where it comes from.
