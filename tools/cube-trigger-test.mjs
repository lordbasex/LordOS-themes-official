// cube-trigger-test.mjs — Cube's controls that open the cube carry cubeTrigger (node tools/cube-trigger-test.mjs).
// lord-server lets lord.cube.open follow only a press of the person's on a node marked cubeTrigger (or its keys,
// server/src/cube/trigger.h); the pager had no mark, so a click on it always fell back to the Overview (cube VM QA on
// the live ISO, 2026-12-06). Checks, in cube/**/*.jsx: every JSX element whose onClick calls openCube( or switchDesktop(
// is marked cubeTrigger; every menu item that opens it says cubeTrigger: true, which Menu.jsx puts on the row's node.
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
// menu items: every item whose onClick opens the cube says cubeTrigger: true, and Menu.jsx puts it on the row's node
// ('key' while the keyboard's highlight is on it: Enter or Space count, server/src/cube/trigger.h)
let items = 0;
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/\{[^{}]*onClick:\s*\(\)\s*=>\s*openCube\(\)[^{}]*\}/g)) {
    items++;
    check(`${path.relative(root, f)}: the menu item ${m[0].slice(0, 60)}… is marked cubeTrigger`, /cubeTrigger:\s*true/.test(m[0]));
  }
}
check('found the logo menu\'s "Turn the cube"', items > 0);
const menu = readFileSync(path.join(root, 'cube/components/Menu.jsx'), 'utf8');
check('Menu.jsx marks the row: a press, and \'key\' while highlighted', /cubeTrigger=\{item\.cubeTrigger && !off \? \(lit \? 'key' : true\) : undefined\}/.test(menu));
process.exit(fails ? 1 : 0);
