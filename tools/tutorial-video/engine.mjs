// Tutorial engine: drives the app scene by scene.
//   DEV mode    - runs actions quickly, screenshots each scene end (for debugging)
//   RECORD mode - fake cursor + Hindi subtitle bar, waits for each voice clip
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export { chromium };
import { chromium } from 'playwright';

export const BASE = 'http://localhost:5176';
// Work folder: recordings, audio and screenshots are written under here.
export const SP = path.join(path.dirname(fileURLToPath(import.meta.url)), 'work');
const PASSWORDS = { admin: 'Admin@123' };
const VIEW = { width: 1280, height: 720 };

// Injected on every page: a visible cursor, a click ripple and the subtitle bar.
const OVERLAY = `
(() => {
  if (window.__tutInit) return; window.__tutInit = true;
  const boot = () => {
    const st = document.createElement('style');
    st.textContent = \`
      #__cur{position:fixed;z-index:2147483647;width:22px;height:22px;pointer-events:none;left:-50px;top:-50px;
        transition:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}
      .__rip{position:fixed;z-index:2147483646;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;
        border:3px solid #f59e0b;pointer-events:none;animation:__r .6s ease-out forwards}
      @keyframes __r{from{transform:scale(.3);opacity:1}to{transform:scale(1.6);opacity:0}}
      #__cap{position:fixed;z-index:2147483645;left:50%;bottom:18px;transform:translateX(-50%);max-width:88%;
        background:rgba(12,18,28,.86);color:#fff;font:600 21px/1.45 'Nirmala UI','Mangal',sans-serif;
        padding:10px 22px;border-radius:10px;text-align:center;pointer-events:none;box-shadow:0 4px 18px rgba(0,0,0,.3)}
      #__cap:empty{display:none}
      #__cap.top{bottom:auto;top:10px}
      #__tag{position:fixed;z-index:2147483645;right:16px;top:58px;background:#f59e0b;color:#111;
        font:700 14px/1 'Segoe UI',sans-serif;padding:8px 12px;border-radius:6px;pointer-events:none}
      #__tag:empty{display:none}
      .__hl{outline:3px solid #f59e0b !important;outline-offset:3px;border-radius:6px;transition:outline .2s}
    \`;
    document.head.appendChild(st);
    const cur = document.createElement('div'); cur.id='__cur';
    cur.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 2l7 19 2.6-7.4L20 11z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    const cap = document.createElement('div'); cap.id='__cap';
    const tag = document.createElement('div'); tag.id='__tag';
    document.body.append(cur, cap, tag);
    const p = JSON.parse(sessionStorage.getItem('__tut') || '{}');
    cap.textContent = p.cap || ''; tag.textContent = p.tag || '';
    if (p.x != null) { cur.style.left = p.x+'px'; cur.style.top = p.y+'px'; }
    setInterval(() => { const m = document.querySelector('.modal, [role="dialog"]'); cap.classList.toggle('top', !!m); }, 150);
    addEventListener('mousemove', e => { cur.style.left=e.clientX+'px'; cur.style.top=e.clientY+'px';
      const s = JSON.parse(sessionStorage.getItem('__tut')||'{}'); s.x=e.clientX; s.y=e.clientY; sessionStorage.setItem('__tut', JSON.stringify(s)); }, true);
    addEventListener('mousedown', e => { const r=document.createElement('div'); r.className='__rip';
      r.style.left=e.clientX+'px'; r.style.top=e.clientY+'px'; document.body.appendChild(r); setTimeout(()=>r.remove(),700); }, true);
  };
  window.__tutSet = (k, v) => { const s = JSON.parse(sessionStorage.getItem('__tut')||'{}'); s[k]=v; sessionStorage.setItem('__tut', JSON.stringify(s));
    const el = document.getElementById(k==='cap'?'__cap':'__tag'); if (el) el.textContent = v || ''; };
  if (document.body) boot(); else addEventListener('DOMContentLoaded', boot);
})();`;

export class Tut {
  constructor({ record = false, clips = {}, outDir }) {
    this.record = record; this.clips = clips; this.outDir = outDir; this.timeline = [];
  }

  async open(sceneId, storageState) {
    this.browser ??= await chromium.launch();
    const opts = { viewport: VIEW, locale: 'en-IN', timezoneId: 'Asia/Kolkata' };
    if (storageState) opts.storageState = storageState;
    if (this.record) opts.recordVideo = { dir: `${this.outDir}/raw`, size: VIEW };
    this.ctx = await this.browser.newContext(opts);
    if (this.record) await this.ctx.addInitScript(OVERLAY);
    this.page = await this.ctx.newPage();
    this.page.setDefaultTimeout(20000);
    this.t0 = Date.now();
    this.scene = { id: sceneId, segs: [] };
    this.page.on('response', async (r) => {
      if (r.status() >= 400 && r.url().includes('/api/') && !r.url().includes('/auth/refresh')) {
        let t = ''; try { t = (await r.text()).slice(0, 250); } catch { /* gone */ }
        console.log('   HTTP', r.status(), r.request().method(), r.url().replace(BASE, ''), t);
      }
    });
    this.page.on('pageerror', (e) => console.log('   PAGEERR', e.message.slice(0, 200)));
  }

  /** Marks the moment the scene's picture is "ready" - video before this is trimmed. */
  ready() { this.scene.start = (Date.now() - this.t0) / 1000; }

  async close() {
    if (!this.record) await this.shot(`end-${this.scene.id}`);
    this.scene.end = (Date.now() - this.t0) / 1000;
    const path = this.record ? await this.page.video().path() : null;
    await this.ctx.close();
    if (path) { this.scene.video = path; this.timeline.push(this.scene); }
    fs.writeFileSync(`${this.outDir}/timeline.json`, JSON.stringify(this.timeline, null, 1));
  }

  async shot(name) {
    if (!this.record && this.page && !this.page.isClosed()) await this.page.screenshot({ path: `${this.outDir}/${name}.png` }).catch(() => {});
  }

  /** One narration line, spoken while `act` runs; waits until the voice has finished. */
  async say(text, act) {
    const t = (Date.now() - this.t0) / 1000;
    if (this.record) {
      await this.setCap(text);
      this.scene.segs.push({ t, text });
    } else console.log('  >', text.slice(0, 70));
    const began = Date.now();
    if (act) await act();
    if (this.record) {
      const dur = this.clips[text];
      if (dur == null) throw new Error('No voice clip for: ' + text);
      const left = dur * 1000 + 350 - (Date.now() - began);
      if (left > 0) await this.page.waitForTimeout(left);
    }
  }

  async setCap(text) { await this.page.evaluate((v) => window.__tutSet?.('cap', v), text).catch(() => {}); }
  async tag(text) { if (this.record) await this.page.evaluate((v) => window.__tutSet?.('tag', v), text).catch(() => {}); }
  async pause(ms) { if (this.record) await this.page.waitForTimeout(ms); }

  // ---- human-looking actions ----------------------------------------------
  loc(target) { return typeof target === 'string' ? this.page.locator(target) : target; }

  async moveTo(target) {
    const l = this.loc(target).first();
    await l.scrollIntoViewIfNeeded().catch(() => {});
    if (!this.record) return l;
    const b = await l.boundingBox();
    if (b) await this.page.mouse.move(b.x + Math.min(b.width / 2, 60), b.y + b.height / 2, { steps: 18 });
    await this.page.waitForTimeout(180);
    return l;
  }
  async click(target) { const l = await this.moveTo(target); await l.click(); await this.pause(350); }
  async btn(name, scope) { await this.click((scope ?? this.page).getByRole('button', { name, exact: true })); }
  async type(target, text) {
    const l = await this.moveTo(target);
    await l.click(); await l.fill('');
    if (this.record) await l.pressSequentially(String(text), { delay: 55 }); else await l.fill(String(text));
    await this.pause(200);
  }
  async fill(target, text) { const l = await this.moveTo(target); await l.fill(String(text)); await this.pause(200); }
  /** Searchable dropdown: type, then click the matching option. */
  async pick(id, text, optText) {
    const l = await this.moveTo('#' + id);
    await l.click(); await l.fill('');
    if (this.record) await l.pressSequentially(text, { delay: 70 }); else await l.fill(text);
    await this.page.waitForTimeout(this.record ? 500 : 300);
    await this.click(this.page.locator('[role="listbox"] [role="option"]').filter({ hasText: optText ?? text }).first());
  }
  /** Native <select>: point at it, then choose. */
  async select(target, label) { const l = await this.moveTo(target); await l.selectOption({ label }); await this.pause(400); }
  /** Searchable dropdown given as a locator rather than an id. */
  async pickL(target, text, optText) {
    const l = await this.moveTo(target);
    await l.click(); await l.fill('');
    if (this.record) await l.pressSequentially(text, { delay: 70 }); else await l.fill(text);
    await this.page.waitForTimeout(this.record ? 500 : 300);
    await this.click(this.page.locator('[role="listbox"] [role="option"]').filter({ hasText: optText ?? text }).first());
  }
  async go(path) { await this.page.goto(BASE + path, { waitUntil: 'networkidle' }); await this.pause(400); }
  /** Sidebar: open the group if needed, then the link - so viewers learn where things live. */
  async nav(group, item) {
    const side = this.page.locator('nav.sidebar');
    const grp = side.locator('.nav-group').filter({ has: this.page.locator('.nav-group-label', { hasText: new RegExp(`^${group}$`) }) });
    const toggle = grp.locator('.nav-group-toggle');
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') { await this.click(toggle); await this.page.waitForTimeout(400); }
    await this.click(grp.locator('a.nav-link', { hasText: new RegExp(`^${item}$`) }));
    await this.page.waitForLoadState('networkidle'); await this.pause(300);
  }
  modal() { return this.page.locator('.modal, [role="dialog"]').last(); }
  async dialog(btn, text) {
    const m = this.modal();
    if (text != null) { const ta = m.locator('textarea').first(); if (await ta.count()) await this.type(ta, text); }
    await this.click(m.getByRole('button', { name: btn, exact: true }));
    await this.page.waitForTimeout(1200);
  }
  async highlight(target, ms = 1200) {
    if (!this.record) return;
    const l = await this.moveTo(target);
    await l.evaluate((e) => e.classList.add('__hl')).catch(() => {});
    await this.page.waitForTimeout(ms);
    await l.evaluate((e) => e.classList.remove('__hl')).catch(() => {});
  }
  async scroll(dy) { if (this.record) { await this.page.mouse.wheel(0, dy); await this.page.waitForTimeout(600); } }

  async login(user) {
    await this.go('/login');
    await this.type('input[name="username"]', user);
    await this.type('input[name="password"]', PASSWORDS[user] ?? 'Shekhawati@123');
    await this.click('button[type="submit"]');
    await this.page.waitForURL((u) => !u.pathname.includes('/login'));
    await this.page.waitForLoadState('networkidle');
  }
  async logout() {
    await this.page.evaluate(() => { const t = sessionStorage.getItem('__tut'); localStorage.clear(); sessionStorage.clear(); if (t) sessionStorage.setItem('__tut', t); });
    await this.ctx.clearCookies();
  }
  async state() { return this.ctx.storageState(); }
}
