// session-rows-test.mjs — Log out, Restart and Shut Down are final in every theme (node tools/session-rows-test.mjs).
// LordOS Hands (its AI agents) never presses a final control, by click or by key: these three are the person's own
// wherever a menu or a panel offers them. Checks every *.jsx of the five themes: a line that calls session.quit(),
// session.restart(), session.shutdown() or session.suspend() from a row or a button says `final: true` (a menu row,
// which Menu.jsx puts on the row's node as handsFinal) or `handsFinal` (a View); Luna's footer buttons are final in
// FootButton itself; Classic's power menu keeps the mark when it wraps its rows; Search's result rows carry the
// result's own `final` (LordOS's "Log out" action). Prints FAIL lines and exits 1 on a failure. Needs only node.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const yes = (name, ok) => { if (ok) pass++; else { fail++; console.log(`FAIL ${name}`); } };
const walk = (dir) => readdirSync(path.join(root, dir)).flatMap((e) => {
  const p = `${dir}/${e}`;
  return statSync(path.join(root, p)).isDirectory() ? walk(p) : /\.jsx$/.test(e) ? [p] : [];
});
const src = (f) => readFileSync(path.join(root, f), 'utf8');

const offers = ['flow', 'cube', 'classic', 'luna', 'workspaces'].flatMap((d) => walk(d))
  .flatMap((f) => src(f).split('\n').map((l, i) => [f, i + 1, l]))
  .filter(([, , l]) => /session\.(quit|restart|shutdown|suspend|lock|switchUser)\(\)/.test(l) && !/^\s*(\/\/|\*|\{\/\*)/.test(l));
// (QA Round 7 review) Lock and Switch user too: locking is final in Search (HL-2), and so in every menu that offers it
yes(`the themes offer them (${offers.length} places)`, offers.length >= 21);
for (const [f, n, l] of offers) {
  const foot = f === 'luna/components/StartMenu.jsx' && /<FootButton /.test(l);
  yes(`${f}:${n} is final`, foot || /final: true/.test(l) || /handsFinal/.test(l));
}
for (const d of ['flow', 'cube', 'classic', 'workspaces']) {
  const all = walk(d).map(src).join('\n');
  yes(`${d}: Log out is offered and final`, /tr\('shell\.menu\.logout'\), final: true, onClick: \(\) => session\.quit\(\)/.test(all));
  yes(`${d}: Restart and Shut Down are final`, /tr\('shell\.menu\.restart'\), final: true/.test(all) && /tr\('shell\.menu\.shutdown'\), final: true/.test(all));
}
yes('luna: the footer buttons (Log Out, Shut Down) are final', /<View handsFinal onClick=\{onClick\}/.test(src('luna/components/StartMenu.jsx')));
yes('classic: the power menu keeps final when it wraps its rows', /powerItems\.map\(\(it\) => \(it === '-' \? it : \{ \.\.\.it, onClick/.test(src('classic/components/StartMenu.jsx')));
yes('flow, cube: Control Center\'s Log Out is final', ['flow', 'cube'].every((d) => /<View handsFinal onClick=\{\(\) => session\.quit\(\)\}>/.test(src(`${d}/components/ControlCenter.jsx`))));
yes('classic, workspaces: Search\'s result rows carry the result\'s final', /final=\{it\.final\}/.test(src('classic/components/StartMenu.jsx')) && /handsFinal=\{final === true \? true : undefined\}/.test(src('classic/components/StartMenu.jsx'))
  && /handsFinal=\{it\.final === true \? true : undefined\}/.test(src('workspaces/components/Search.jsx')));
for (const d of ['flow', 'cube', 'classic']) yes(`${d}: Menu.jsx puts a row's final on its node`, /handsFinal=\{rowFinal\((it|item)\)\}/.test(src(`${d}/components/Menu.jsx`)));
// Enter in a launcher or a search runs the lit row, which no key could be asked for: the surface says which row that
// is (handsSelected) and lord-server asks it before an agent's Enter (a final result, "Log out", is refused; a surface
// that lights no row is refused whole).
for (const [f, name] of [['flow/components/Launchpad.jsx', 'Flow\'s launcher'], ['cube/components/Launcher.jsx', 'Cube\'s launcher']]) {
  yes(`${name}: Enter opens the first app, and that app's tile is the lit one`, /onSubmit=\{\(\) => list\[0\] && open\(list\[0\]\.id\)\}/.test(src(f)) && /handsSelected=\{!!list\[0\] && list\[0\]\.id === a\.id\}/.test(src(f)));
}
yes('Classic\'s start menu: the selected row and group are lit', (src('classic/components/StartMenu.jsx').match(/handsSelected=\{!!selected\}/g) || []).length === 2);
yes('Workspaces\' Search: the selected result and app are lit', (src('workspaces/components/Search.jsx').match(/handsSelected=\{!!selected\}/g) || []).length === 2);
yes('Luna\'s start menu has no search field (nothing for Enter to run)', !/TextInput|SearchField/.test(src('luna/components/StartMenu.jsx')));
// (follow-up) a launcher's tile of an app only the person opens is final (SDK appPersonOnly, guarded for an older LordOS)
for (const f of ['flow/components/Launchpad.jsx', 'cube/components/Launcher.jsx', 'workspaces/components/Search.jsx', 'classic/components/StartMenu.jsx']) {
  const m = src(f);
  yes(`${f}: the person-only test, guarded`, /const personOnly = \(id\) => \{ try \{ return typeof SDK\.appPersonOnly === 'function' && !!SDK\.appPersonOnly\(id\); \} catch \(e\) \{ return false; \} \};/.test(m));
  yes(`${f}: the tiles say it`, /handsFinal=\{personOnly\(a\.id\) \|\| undefined\}/.test(m) || /final=\{personOnly\(a\.id\)\}/.test(m));
}
yes('classic: its pinned tiles and its app rows (All apps, recent)', (src('classic/components/StartMenu.jsx').match(/personOnly\(a\.id\)/g) || []).length === 3);
// (QA round 8, A-3) and the reason LordOS gives the agent's press is open_app's (SDK appPersonOnlyWhy, guarded), on the
// tiles, the app rows and the search results (the SDK's finalWhy)
for (const f of ['flow/components/Launchpad.jsx', 'cube/components/Launcher.jsx', 'workspaces/components/Search.jsx', 'classic/components/StartMenu.jsx']) {
  const m = src(f);
  yes(`${f}: the reason, guarded`, /const personOnlyWhy = \(id\) => \{ try \{ return typeof SDK\.appPersonOnlyWhy === 'function' \? SDK\.appPersonOnlyWhy\(id\) : undefined; \} catch \(e\) \{ return undefined; \} \};/.test(m));
  yes(`${f}: each person-only tile or row says it`, (m.match(/personOnlyWhy\(a\.id\)/g) || []).length === (m.match(/personOnly\(a\.id\)/g) || []).length);
}
yes('workspaces: a search result says the SDK\'s reason', /handsFinal=\{it\.final === true \? true : undefined\} handsFinalWhy=\{it\.final === true \? it\.finalWhy : undefined\}/.test(src('workspaces/components/Search.jsx')));
yes('classic: a search row says the SDK\'s reason', /final=\{it\.final\} finalWhy=\{it\.finalWhy\}/.test(src('classic/components/StartMenu.jsx')) && /handsFinalWhy=\{final === true \? finalWhy : undefined\}/.test(src('classic/components/StartMenu.jsx')));
console.log(`session-rows-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
