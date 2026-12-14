// menu-marks-test.mjs — what each theme's Menu says to LordOS Hands (an AI agent's keys; LordOS docs/HANDS.md).
//
//   node tools/menu-marks-test.mjs
//
// A menu takes the keys with no node focused, so it carries handsPopup and lord-server asks its rows before an
// agent's key. This holds that every part is there in Flow's, Cube's and Classic's Menu.jsx (Luna and Workspaces use
// Classic's), and that ONE test, rowDeny, decides both the mark a row carries itself and whether the row that opens
// its submenu is marked: a row holdsPersonRow counts for its handsDeny ('never', true, any other) is always marked
// on the row too.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let pass = 0, fail = 0;
const yes = (name, ok) => { if (ok) pass++; else { fail++; console.log(`FAIL ${name}`); } };

for (const folder of ['flow', 'cube', 'classic']) {
  const m = fs.readFileSync(path.join(root, folder, 'components', 'Menu.jsx'), 'utf8');
  yes(`${folder}: the menu's box says handsPopup`, /<View ref=\{[^\n]*?\} handsPopup /.test(m));
  yes(`${folder}: a row's handsDeny comes from rowDeny`, /handsDeny=\{rowDeny\((it|item)\)\}/.test(m));
  yes(`${folder}: a row's handsFinal comes from rowFinal (danger and destructive rows auto, as LordOS's menus)`, /handsFinal=\{rowFinal\((it|item)\)\}/.test(m) && !/\.final === true \? true : undefined/.test(m));
  yes(`${folder}: no second test for the row's mark`, !/handsDeny === 'never' \? 'never' : undefined/.test(m));
  yes(`${folder}: the row that opens a submenu holding a person's row is marked`, /submenu && holdsPersonRow\((it|item)\.submenu\) \? <View handsDeny="never" style=\{SUBMENU_MARK_STYLE\} \/>/.test(m));
  yes(`${folder}: no SDK import of the helper (the theme runs on an older LordOS too)`, !/import \{[^}]*\b(holdsPersonRow|rowDeny)\b[^}]*\} from '@lordos\/sdk'/.test(m));
  // the helper itself, as written in the file
  const a = m.indexOf('const rowDeny = '), b = m.indexOf('const SUBMENU_MARK_STYLE');
  yes(`${folder}: the helper is there`, a > 0 && b > a);
  if (!(a > 0 && b > a)) continue;
  const { rowDeny, holdsPersonRow, rowFinal } = new Function(`${m.slice(a, b)}; return { rowDeny, holdsPersonRow, rowFinal };`)();
  yes(`${folder}: rowFinal is LordOS's rule`, rowFinal({ final: true }) === true && rowFinal({ danger: true }) === 'auto' && rowFinal({ destructive: true }) === 'auto' && rowFinal({ danger: true, final: false }) === undefined && rowFinal({ label: 'a' }) === undefined);
  for (const d of ['never', true, 'person']) {
    yes(`${folder}: a row with handsDeny ${d} is marked on the row`, rowDeny({ handsDeny: d }) === (d === 'never' ? 'never' : true));
    yes(`${folder}: and counted for the submenu's mark`, holdsPersonRow([{ label: 'a' }, { label: 'b', handsDeny: d }]) === true);
    yes(`${folder}: at any depth`, holdsPersonRow([{ label: 'more', submenu: [{ label: 'deeper', submenu: [{ handsDeny: d }] }] }]) === true);
  }
  yes(`${folder}: a free row, a separator: no mark`, rowDeny({ label: 'a' }) === undefined && rowDeny('-') === undefined && rowDeny({ handsDeny: false }) === undefined);
  yes(`${folder}: a final row counts for the submenu's mark`, holdsPersonRow([{ label: 'Empty Trash…', final: true }]) === true);
  yes(`${folder}: free rows do not`, holdsPersonRow([{ label: 'a' }, '-', { label: 'b', danger: true, submenu: [{ label: 'c' }] }]) === false);
  yes(`${folder}: a submenu that is not a list yet counts as holding one`, holdsPersonRow(() => []) === true && holdsPersonRow(null) === false);
  // every row holdsPersonRow counts for its handsDeny marks itself: the two can never disagree
  for (const it of [{ handsDeny: 'never' }, { handsDeny: true }, { handsDeny: 'person' }, { handsDeny: 1 }, { label: 'x' }, { handsDeny: '' }])
    yes(`${folder}: row and submenu agree on ${JSON.stringify(it)}`, holdsPersonRow([it]) === (rowDeny(it) !== undefined));
}
// Luna's app skins draw Files' (and Terminal's, the Editor's) context menu themselves (skins/files.jsx): the same marks,
// handsPopup on the menu's box, and ContextMenu.handsMarks so LordOS knows the rows carry them; its Empty Trash task is
// final (LordOS QA Round 7, HL-1)
{
  const m = fs.readFileSync(path.join(root, 'luna', 'skins', 'files.jsx'), 'utf8');
  yes('luna skin: the menu box says handsPopup', /<View handsPopup style=\{\{ minWidth: 190/.test(m));
  yes('luna skin: a row passes its marks', /handsFinal=\{rowFinal\(it\)\} handsDeny=\{rowDeny\(it\)\}/.test(m));
  yes('luna skin: the submenu mark', /it\.submenu && holdsPersonRow\(it\.submenu\) \? <View handsDeny="never" style=\{SUBMENU_MARK_STYLE\} \/>/.test(m));
  yes('luna skin: it says it carries the marks', /^ContextMenu\.handsMarks = true;/m.test(m));
  yes('luna skin: Empty Trash is a final task', /label=\{tr\('files\.menu\.emptyTrash'\)\} onClick=\{a\.emptyTrash\} final \/>/.test(m) && /handsFinal=\{final === true \? true : undefined\}/.test(m));
  const a = m.indexOf('const rowDeny = '), b = m.indexOf('const SUBMENU_MARK_STYLE');
  const { rowDeny, holdsPersonRow, rowFinal } = new Function(`${m.slice(a, b)}; return { rowDeny, holdsPersonRow, rowFinal };`)();
  // the same rule as LordOS's own menus (sdk/menunav.js rowFinal): with handsMarks the skin marks its rows itself
  yes('luna skin: rowFinal is LordOS\'s rule (final true; danger or destructive auto; final: false nothing)',
    rowFinal({ final: true }) === true && rowFinal({ danger: true }) === 'auto' && rowFinal({ destructive: true }) === 'auto'
    && rowFinal({ danger: true, final: false }) === undefined && rowFinal({ danger: true, final: true }) === true && rowFinal({ label: 'Open' }) === undefined && rowFinal('-') === undefined);
  yes('luna skin: the share row is never', rowDeny({ label: 'Share', handsDeny: 'never' }) === 'never' && holdsPersonRow([{ final: true }]) && !holdsPersonRow([{ label: 'Open' }]));
  // (K-1) the keyboard: the menu holds the keys, and its Enter never chooses a person's row for an agent
  yes('luna skin: the menu holds the keys while open', /takeTextFocus\(tok, onKey\)/.test(m) && /releaseTextFocus\(tok\)/.test(m));
  yes('luna skin: Enter skips a person\'s row for an agent', /if \(\(rowDeny\(it\) !== undefined \|\| rowFinal\(it\) !== undefined\) && agentKey\(\)\) \{[\s\S]{0,300}?lord\.hands\.refuseInput\([\s\S]{0,120}?return true;\s*\}/.test(m));
  const k1 = m.indexOf('const keyRow = '), k2 = m.indexOf('const agentKey = ');
  const { keyRow, stepRow } = new Function(`${m.slice(k1, k2)}; return { keyRow, stepRow };`)();
  const L = [{ label: 'a' }, '-', { header: 'h' }, { label: 'b', disabled: true }, { label: 'c' }];
  yes('luna skin: ↓ skips separators, headers and disabled rows, and wraps', stepRow(L, -1, 1) === 0 && stepRow(L, 0, 1) === 4 && stepRow(L, 4, 1) === 0 && stepRow(L, 0, -1) === 4 && stepRow(L, -1, -1) === 4);
  yes('luna skin: a menu of nothing to stop on', stepRow(['-', { header: 'x' }], -1, 1) === -1 && !keyRow('-'));
  {
    const a1 = m.indexOf('const agentKey = '), a2 = m.indexOf('\n', a1);
    const probe = (lord) => new Function('lord', `${m.slice(a1, a2)}; return agentKey();`)(lord);
    yes('luna skin: agentKey fails closed', probe(undefined) === true && probe({}) === true && probe({ hands: {} }) === true
      && probe({ hands: { injecting: () => { throw new Error('x'); } } }) === true && probe({ hands: { injecting: () => true } }) === true
      && probe({ hands: { injecting: () => false } }) === false);
  }
  for (const f of ['terminal.jsx', 'editor.jsx']) yes(`luna skin: ${f} uses the same marked menu`, /import \{ ContextMenu \} from '\.\/files\.jsx';/.test(fs.readFileSync(path.join(root, 'luna', 'skins', f), 'utf8')));
}
// (follow-up) the menu bar's menus of the focused window carry that window (handsWin): Hands records a click in them as
// the app's, not the shell's; the LordOS menu stays the shell's
for (const [menu, bar] of [['flow/components/Menu.jsx', 'flow/components/MenuBar.jsx'], ['cube/components/Menu.jsx', 'cube/components/TideBar.jsx']]) {
  const m = fs.readFileSync(path.join(root, menu), 'utf8'), b = fs.readFileSync(path.join(root, bar), 'utf8');
  yes(`${menu}: the menu box carries its window`, /<View ref=\{ref\} handsPopup handsWin=\{typeof win === 'string' && win \? win : undefined\}/.test(m));
  yes(`${menu}: its submenu carries the same window`, /<Menu key=\{subMenu\.row\} sub win=\{win\}/.test(m));
  yes(`${bar}: only the app's own menus (app0…) pass the focused window; LordOS, app, Window and Help none`, /win=\{\/\^app\\d\+\$\/\.test\(open\.name\) && focused \? focused : undefined\}/.test(b) && /menus\[`app\$\{i\}`\]/.test(b));
  const tied = (name) => /^app\d+$/.test(name);
  yes(`${bar}: the rule ties app0 and app3, never logo, app, window or help`, tied('app0') && tied('app3') && !['logo', 'app', 'window', 'help', 'app0x'].some(tied));
}
// (follow-up) Luna's menu: the pointer and the keyboard light one row, the active one
{
  const m = fs.readFileSync(path.join(root, 'luna', 'skins', 'files.jsx'), 'utf8');
  yes('luna skin: one lit row when the keyboard drives the menu', /const lit = \(steered \? active : hover \|\| active\) && !it\.disabled;/.test(m)
    && /sub && \(steered \? subOpen \|\| \(active && hover\) : hover \|\| subOpen\)/.test(m));
}
console.log(`menu-marks-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
