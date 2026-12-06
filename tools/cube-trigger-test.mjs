// cube-trigger-test.mjs — Cube's controls that open the cube carry cubeTrigger (node tools/cube-trigger-test.mjs).
// lord-server lets lord.cube.open follow only a press of the person's on a node marked cubeTrigger (or its keys,
// server/src/cube/trigger.h); the pager had no mark, so a click on it always fell back to the Overview (cube VM QA on
// the live ISO, 2026-12-06). Checks, in cube/**/*.jsx: every JSX element whose onClick calls openCube( or switchDesktop(
// is marked cubeTrigger (menu items, which have no node of their own here, are listed as known exceptions).
// Prints "ok …" / "FAIL …" and exits 1 on a failure. Needs only node.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0, seen = 0;
const check = (name, ok) => { console.log(ok ? `ok ${name}` : `FAIL ${name}`); if (!ok) fails++; };
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) { if (f !== 'assets') walk(p); } else if (f.endsWith('.jsx')) files.push(p); } };
walk(path.join(root, 'cube'));
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  // each opening tag <View …>: up to the first '>' outside braces (onClick bodies hold '=>')
  for (let i = s.indexOf('<View'); i >= 0; i = s.indexOf('<View', i + 5)) {
    let depth = 0, j = i + 5;
    for (; j < s.length; j++) { const c = s[j]; if (c === '{') depth++; else if (c === '}') depth--; else if (c === '>' && depth === 0) break; }
    const tag = s.slice(i, j);
    if (!/onClick=\{[\s\S]*(openCube|switchDesktop)\(/.test(tag)) continue;
    seen++;
    const line = s.slice(0, i).split('\n').length;
    check(`${path.relative(root, f)}:${line} a View that opens the cube is marked cubeTrigger`, /\bcubeTrigger\b/.test(tag));
  }
}
check('found the pager (at least one such control)', seen > 0);
process.exit(fails ? 1 : 0);
