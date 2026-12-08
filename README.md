# LordOS-themes-official

The official desktop styles of [LordOS](https://lordos.org): **Flow**, **Classic**, **Workspaces** and **Luna**. Each one
draws the whole desktop (bars, Dock or taskbar, menus, window frames) as a React app that LordOS's own engine paints.
They ship with LordOS and are chosen in **Settings → Appearance → Desktop style**. Each has its own wallpaper, shown
while the person hasn't chosen one (`theme.json` `"wallpaper": { "id" }`, LordOS 0.8.9.6.3).

This repository was called LordOS-themes until 2026-11-28; GitHub sends the old address here. Desktop styles made by
the community are in **[LordOS-themes-community](https://github.com/lordbasex/LordOS-themes-community)** (Celeste, by
u/ExcuseOutside4981, moved there in LordOS 0.8.9.6.3).

## How a theme reaches LordOS

- **Official themes (this repository): bundled.** LordOS pins one commit of this repository (`themes/upstream.json` in
  its tree), keeps a checked copy of that commit's [`catalog.json`](catalog.json) (`themes/catalog.json`) and copies
  each theme's source into `themes/<id>/` with `tools/themes-sync.mjs`, which refuses a file whose size or SHA-256 isn't
  the catalog's. LordOS's build then bundles and signs them with the rest of its code, offline, from its own tree: they
  have the whole SDK and are updated with LordOS.
- **Community themes: installed by the person.** Today a community theme installs from its source `.zip` in
  Settings → Appearance → Install from a File…: LordOS checks and builds it itself (in a sandbox) and runs it in an
  isolated realm with a restricted API, after a one-time confirmation that names its author. From LordOS 0.8.9.6.3 (in
  development), Settings → Appearance also lists them from LordOS's **signed catalog**
  ([lordos.org/themes](https://lordos.org/themes/)), so they install with one click.

Themes have names of their own, never "Lord …". `catalog.json` and the table below are written by
`node tools/catalog.mjs` from each folder's `theme.json` and `themes.json`; never edit them by hand. Each folder holds the
theme's source (synced into LordOS), its `theme.json`, `README.md`, `LICENSE`, `PROVENANCE.md` and `screenshots/`
(dark and light, taken headless with a demo identity). To change one, see [CONTRIBUTING.md](CONTRIBUTING.md).

| Dark and light | Theme | LordOS id | Version |
|---|---|---|---|
| <a href="flow/"><img src="flow/screenshots/dark.png" width="220" alt="Flow, dark mode"></a> <a href="flow/"><img src="flow/screenshots/light.png" width="220" alt="Flow, light mode"></a> | **[Flow](flow/)** ★<br>Menu bar, magnifying dock, app launcher and Control Center. | `default` | 0.8.9.6.3 (LordOS 0.8.9.6.2 or later) |
| <a href="classic/"><img src="classic/screenshots/dark.png" width="220" alt="Classic, dark mode"></a> <a href="classic/"><img src="classic/screenshots/light.png" width="220" alt="Classic, light mode"></a> | **[Classic](classic/)** ★<br>A centered taskbar with a start menu, quick settings, a notification panel, window snapping and a task view. | `classic` | 0.8.9.6.3 (LordOS 0.8.9.6.3 or later) |
| <a href="workspaces/"><img src="workspaces/screenshots/dark.png" width="220" alt="Workspaces, dark mode"></a> <a href="workspaces/"><img src="workspaces/screenshots/light.png" width="220" alt="Workspaces, light mode"></a> | **[Workspaces](workspaces/)** ★<br>Activities with their own apps and layouts, a Context Spine, tiling per display and three effects styles. | `workspaces` | 0.8.9.6.3 (LordOS 0.8.9.6.2 or later) |
| <a href="luna/"><img src="luna/screenshots/dark.png" width="220" alt="Luna, dark mode"></a> <a href="luna/"><img src="luna/screenshots/light.png" width="220" alt="Luna, light mode"></a> | **[Luna](luna/)** ★<br>A tribute to the desktops of 2001: blue title bars with rounded tops, a green start button on a blue taskbar, and Files with a task pane. | `luna` | 0.8.9.6.3 (LordOS 0.8.9.6.2 or later) |
| <a href="cube/"><img src="cube/screenshots/dark.png" width="220" alt="Cube, dark mode"></a> <a href="cube/"><img src="cube/screenshots/light.png" width="220" alt="Cube, light mode"></a> | **[Cube](cube/)**<br>Floating glass pills, a reef of apps and desktops on a 3D glass cube. | `cube` | 0.8.10 (LordOS 0.8.10.1 or later) |

★ verified: an official theme, reviewed and signed with LordOS. Every file's size and SHA-256 is in [`catalog.json`](catalog.json).

## Contributing and security

- [`CONTRIBUTING.md`](CONTRIBUTING.md), and LordOS's [code of conduct](https://github.com/lordbasex/LordOS/blob/main/CODE_OF_CONDUCT.md).
- Found a vulnerability in a theme? Please read LordOS's [`SECURITY.md`](https://github.com/lordbasex/LordOS/blob/main/SECURITY.md)
  and don't open a public issue.
- Bugs and ideas: [how to report](https://lordos.org/legal/issues/).

## Made by iPERFEX

The official LordOS themes are developed by [iPERFEX](https://www.iperfex.com/?lang=en), with LordOS. To work with us on
LordOS (sponsorship, collaborations, custom apps or support), see [lordos.org/about](https://lordos.org/about/).

## License

MIT for the themes' code (see [`LICENSE`](LICENSE) and each folder's own). The wallpapers they name are LordOS's (see
LordOS's [`THIRD_PARTY.md`](https://github.com/lordbasex/LordOS/blob/main/THIRD_PARTY.md)).
The LordOS name, logo and Lumo are covered by the [trademark policy](https://lordos.org/legal/trademark/).

Copyright © 2026 [iPERFEX](https://www.iperfex.com/?lang=en). All rights reserved for the website, brand and content; the code is free software under the MIT license.
