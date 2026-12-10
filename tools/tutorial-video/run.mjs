// node run.mjs [--record] [--from 03] [--to 05]
import fs from 'node:fs';
import { Tut, SP, BASE, chromium } from './engine.mjs';
import { SCENES as S1 } from './flow.mjs';
import { SCENES2 } from './flow2.mjs';
const SCENES = [...S1, ...SCENES2];

const args = process.argv.slice(2);
const record = args.includes('--record');
const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const from = arg('--from'), to = arg('--to');
const outDir = `${SP}/${record ? 'rec' : 'dev'}`;
fs.mkdirSync(`${outDir}/raw`, { recursive: true });
const clips = record ? JSON.parse(fs.readFileSync(`${SP}/audio/durations.json`, 'utf8')) : {};

const t = new Tut({ record, clips, outDir });
t.browser = await chromium.launch();
if (record && from && fs.existsSync(`${outDir}/timeline.json`)) {
  t.timeline = JSON.parse(fs.readFileSync(`${outDir}/timeline.json`, 'utf8')).filter((s) => s.id < from);
}

// Sessions for each user, obtained off camera.
const states = {};
async function stateFor(user) {
  if (!user) return undefined;
  if (!states[user]) {
    const helper = new Tut({ record: false, outDir });
    helper.browser = t.browser;
    await helper.open('login-' + user);
    await helper.login(user);
    states[user] = await helper.state();
    await helper.ctx.close();
  }
  return states[user];
}

let active = !from;
for (const s of SCENES) {
  if (!active && s.id.startsWith(from)) active = true;
  if (!active) continue;
  console.log(`\n=== ${s.id}`);
  const st = await stateFor(s.as);
  await t.open(s.id, st);
  const started = Date.now();
  try {
    await s.run(t);
  } catch (e) {
    console.log('FAILED in', s.id, '\n', e.message.split('\n').slice(0, 8).join('\n'));
    await t.page.screenshot({ path: `${outDir}/FAIL-${s.id}.png` }).catch(() => {});
    await t.close();
    await t.browser.close();
    process.exit(1);
  }
  await t.close();
  console.log(`    ok (${((Date.now() - started) / 1000).toFixed(0)}s)`);
  if (to && s.id.startsWith(to)) break;
}
await t.browser.close();
console.log('\nDONE', BASE);
