// cube-wallpaper-test.mjs — Cube's default picture is one source of truth (node tools/cube-wallpaper-test.mjs).
// The desktop drew the reef while tokens.defaultWallpaper was missing, so everything else that asks the theme for its
// default (the Overview's desktop strip, sdk/overview.jsx; Settings → Wallpaper; the Control Center's tile) fell back to
// LordOS's own picture (found on a live ISO session, 2026-12-06). Checks:
//   - makeTheme gives defaultWallpaper in both modes, and it is one of the theme's own wallpapers (reef-dusk dark,
//     reef-lagoon light);
//   - every wallpaperIdFor( call in cube/ passes the theme's default (three arguments), so none falls back to LordOS's;
//   - (2026-12-06) Cube has no wallpaper: theme.json "background": "aquarium", CubeBackground over the reef still on
//     each display, no moving or chosen wallpaper, no wallpaper item in the desktop menu or Control Center.
// Prints "ok …" / "FAIL …" and exits 1 on a failure. Needs only node.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cube = path.join(root, 'cube');
let fails = 0;
const check = (name, ok, detail = '') => { console.log(ok ? `ok ${name}` : `FAIL ${name} ${detail}`); if (!ok) fails++; };

// tokens.js with '@lordos/sdk' replaced by a stub (LordOS's collection is not needed here)
const dir = mkdtempSync(path.join(tmpdir(), 'cube-tokens-'));
try {
  writeFileSync(path.join(dir, 'sdk.mjs'), "export const lordosWallpapers = [{ id: 'lumo-celestial', category: 'lumo' }];\n");
  const src = readFileSync(path.join(cube, 'tokens.js'), 'utf8').replace(/from '@lordos\/sdk'/g, "from './sdk.mjs'");
  writeFileSync(path.join(dir, 'tokens.mjs'), src);
  const { makeTheme } = await import(pathToFileURL(path.join(dir, 'tokens.mjs')).href);
  for (const [mode, want] of [['dark', 'reef-dusk'], ['light', 'reef-lagoon']]) {
    const t = makeTheme({ mode, accent: 'coral', effects: true });
    check(`${mode}: defaultWallpaper is ${want}`, t.defaultWallpaper === want, `got ${JSON.stringify(t.defaultWallpaper)}`);
    check(`${mode}: the default is one of the theme's own wallpapers`, t.wallpapers.some((w) => w.id === t.defaultWallpaper && w.src.startsWith('assets/')));
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// every wallpaperIdFor( call names a default (its third argument)
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) { if (f !== 'assets') walk(p); } else if (/\.(jsx?|mjs)$/.test(f)) files.push(p); } };
walk(cube);
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/wallpaperIdFor\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g)) {
    const args = m[1].split(',').map((a) => a.trim()).filter(Boolean);
    check(`${path.relative(root, f)}: wallpaperIdFor(${m[1]}) passes the theme's default`, args.length >= 3);
  }
}
// Cube has no wallpaper (maintainer, 2026-12-06): the desktop's background is the cube's live aquarium
const meta = JSON.parse(readFileSync(path.join(cube, 'theme.json'), 'utf8'));
check('theme.json: "background": "aquarium", with "cube" in supports', meta.background === 'aquarium' && Array.isArray(meta.supports) && meta.supports.includes('cube'));
const all = files.map((f) => [path.relative(root, f), readFileSync(f, 'utf8')]);
const index = readFileSync(path.join(cube, 'index.jsx'), 'utf8');
check('index.jsx draws CubeBackground on each display', /all\.map\(\(d\) => <CubeBackground [^>]*display=\{d\}/.test(index));
check('no moving wallpaper and no chosen wallpaper anywhere', all.every(([, s]) => !/MotionWallpaper|wallpaperIdFor\(|wallpaperPatch\(/.test(s)),
  all.filter(([, s]) => /MotionWallpaper|wallpaperIdFor\(|wallpaperPatch\(/.test(s)).map(([f]) => f).join(' '));
check('the still under it is the theme\'s own reef (tokens.defaultWallpaper)', /findWallpaper\(t\.wallpapers, t\.defaultWallpaper\)/.test(index));
check('no "Change wallpaper" in the desktop menu, no wallpaper tile in Control Center',
  !/shell\.desktop\.wallpaper/.test(index) && !/shell\.cc\.wallpaper/.test(readFileSync(path.join(cube, 'components/ControlCenter.jsx'), 'utf8')));
process.exit(fails ? 1 : 0);
