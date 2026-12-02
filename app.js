const DB = 'nwpro', STORE = 'kv', KEYNAME = 'v3';
const ICON = {
  eq:'<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>',
  mf:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/>',
  fd:'<path d="M3 10l9-6 9 6M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18"/>',
  epf:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  gold:'<circle cx="12" cy="12" r="8"/><path d="M9 12h6M12 9v6"/>',
  crypto:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/>',
  re:'<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
  cash:'<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="16" cy="12.5" r="1.5"/>',
  loan:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  other:'<circle cx="12" cy="12" r="3"/>',
  dash:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  goal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  tool:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
  cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  flow:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  refresh:'<path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="M5 12l4 4 10-10"/>'
};
const svg = (k, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ICON.other}</svg>`;
const TI = { 'Equity': 'eq', 'Mutual fund': 'mf', 'FD': 'fd', 'EPF/PPF/NPS': 'epf', 'Gold': 'gold', 'Crypto': 'crypto', 'Real estate': 're', 'Cash': 'cash', 'Other': 'other' };
const CATS = ['Food','Rent','EMI','Travel','Shopping','Bills','Health','Education','Entertainment','Other'];
const INC = ['Salary','Business','Investment income','Rental income','Other income'];
const ATYPES = Object.keys(TI);
const LTYPES = ['Home loan','Car loan','Personal loan','Credit card','Education loan','Other'];
const LIQ = ['Cash','FD'];
const COLORS = [['#6366f1','Indigo'],['#10b981','Emerald'],['#f59e0b','Amber'],['#ef4444','Red'],['#06b6d4','Cyan'],['#8b5cf6','Violet'],['#ec4899','Pink']];
const ROUTES = [['dash','Dashboard','dash'],['assets','Assets','cash'],['liabs','Liabilities','loan'],['cash','Cash flow','flow'],['goals','Goals','goal'],['tools','Tools','tool'],['settings','Settings','cog']];
const ADD = { assets: 'asset', liabs: 'liab', cash: 'txn', goals: 'goal' };
const COL = { asset: 'assets', liab: 'liabs', txn: 'txns', goal: 'goals' };
const SCH = {
  asset: { title: 'Asset', f: [
    { k: 'name', l: 'Name', req: 1 },
    { k: 'type', l: 'Type', t: 'sel', o: ATYPES },
    { k: 'symbol', l: 'Stock symbol (e.g. RELIANCE)' },
    { k: 'code', l: 'Mutual fund AMFI scheme code' },
    { k: 'units', l: 'Units', t: 'num' },
    { k: 'price', l: 'Price per unit (auto-updates if live)', t: 'num' },
    { k: 'value', l: 'Current value (if no units)', t: 'num' },
    { k: 'maturity', l: 'Maturity date (FD, bonds)', t: 'date' },
    { k: 'notes', l: 'Notes' } ] },
  liab: { title: 'Liability', f: [
    { k: 'name', l: 'Name', req: 1 },
    { k: 'type', l: 'Type', t: 'sel', o: LTYPES },
    { k: 'outstanding', l: 'Outstanding balance', t: 'num', req: 1 },
    { k: 'emi', l: 'Monthly EMI', t: 'num' },
    { k: 'rate', l: 'Interest rate % p.a.', t: 'num' },
    { k: 'due', l: 'EMI due day (1–31)', t: 'num' } ] },
  txn: { title: 'Transaction', f: [
    { k: 'kind', l: 'Type', t: 'sel', o: [['out', 'Expense'], ['in', 'Income']] },
    { k: 'date', l: 'Date', t: 'date', req: 1 },
    { k: 'cat', l: 'Category', t: 'sel', o: [...CATS, ...INC] },
    { k: 'amt', l: 'Amount', t: 'num', req: 1 },
    { k: 'note', l: 'Note' } ] },
  goal: { title: 'Goal', f: [
    { k: 'name', l: 'Goal', req: 1 },
    { k: 'target', l: 'Target amount', t: 'num', req: 1 },
    { k: 'saved', l: 'Saved so far', t: 'num' },
    { k: 'date', l: 'Target date', t: 'date' } ] }
};

const enc = new TextEncoder(), dec = new TextDecoder();
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => new Intl.NumberFormat(CFG().locale || 'en-IN', { style: 'currency', currency: CFG().currency || 'INR', maximumFractionDigits: 0 }).format(Math.round(n || 0));
const F = n => isFinite(n) ? fmt(n) : '—';
const K = n => Math.abs(n) >= 1e7 ? (n / 1e7).toFixed(1) + ' Cr' : Math.abs(n) >= 1e5 ? (n / 1e5).toFixed(1) + ' L' : Math.round(n / 1000) + 'k';
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ym = d => localDate(d).slice(0, 7);
const today = () => localDate();
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return localDate(d); };
const av = a => (a.units && a.price) ? a.units * a.price : (+a.value || 0);
const b64 = u => { let s = ''; u.forEach(b => s += String.fromCharCode(b)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const EMPTYD = () => ({ assets: [], liabs: [], txns: [], goals: [], snaps: [], budgets: {} });

let KEY = null, META = null, VAULT = null, S = null;
let route = 'dash', range = 90, month = ym(new Date()), q = '', fdef = null, lastAct = Date.now();
const charts = {};

/* ---------- encrypted local database (IndexedDB) ---------- */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function dbGet(k) {
  const db = await idb();
  return new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function dbPut(k, v) {
  const db = await idb();
  return new Promise((res, rej) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(v, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
}
async function derive(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(obj, k = KEY) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj)));
  return { iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}
async function open(box, k = KEY) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.ct));
  return JSON.parse(dec.decode(pt));
}
let queue = Promise.resolve();
function save() {
  if (!KEY || !VAULT) return;
  queue = queue.then(async () => { await dbPut(KEYNAME, await seal(VAULT)); }).catch(() => toast('Could not save. Check storage settings.'));
  return queue;
}

/* ---------- vault helpers ---------- */
function setActive(id) {
  VAULT.active = id;
  S = VAULT.profiles.find(p => p.id === id).d;
}
function ensureActive() {
  if (!VAULT.profiles.some(p => p.id === VAULT.active)) setActive(VAULT.profiles[0].id);
  else setActive(VAULT.active);
}
function snapToday() {
  if (!S || (!S.assets.length && !S.liabs.length)) return;
  const t = totals(), d = today();
  const rec = { date: d, nw: Math.round(t.NW), a: Math.round(t.A), l: Math.round(t.L) };
  const i = S.snaps.findIndex(s => s.date === d);
  if (i >= 0) S.snaps[i] = rec; else S.snaps.push(rec);
  S.snaps.sort((a, b) => a.date.localeCompare(b.date));
}
function commit() { snapToday(); save(); render(); }
function toast(m) {
  const t = $('#toast'); t.textContent = m; t.classList.add('show');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2400);
}
function totals() {
  const A = S.assets.reduce((s, a) => s + av(a), 0);
  const L = S.liabs.reduce((s, l) => s + (+l.outstanding || 0), 0);
  return { A, L, NW: A - L };
}
function monthTxns(m) { return S.txns.filter(x => x.date.slice(0, 7) === m); }
function sumK(arr, k) { return arr.filter(x => x.kind === k).reduce((s, x) => s + (+x.amt || 0), 0); }
function emergency() {
  const ms = [0, 1, 2].map(i => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return ym(d); });
  const spend = ms.reduce((s, m) => s + sumK(monthTxns(m), 'out'), 0) / 3;
  const liquid = S.assets.filter(a => LIQ.includes(a.type)).reduce((s, a) => s + av(a), 0);
  return spend ? liquid / spend : null;
}
function payoffMonths(l) {
  const r = (+l.rate || 0) / 1200, P = +l.outstanding, E = +l.emi;
  if (!E || !P) return null;
  if (!r) return Math.ceil(P / E);
  if (E <= P * r) return Infinity;
  return Math.ceil(-Math.log(1 - r * P / E) / Math.log(1 + r));
}
function budgetRows(m) {
  return Object.entries(S.budgets).map(([cat, limit]) => ({
    cat, limit: +limit,
    spent: monthTxns(m).filter(x => x.kind === 'out' && x.cat === cat).reduce((s, x) => s + (+x.amt || 0), 0)
  }));
}
function reminders() {
  const out = [], now = new Date(), lim = new Date(now.getTime() + 30 * 864e5);
  S.assets.forEach(a => {
    if (!a.maturity) return;
    const d = new Date(a.maturity + 'T00:00:00');
    if (d >= now && d <= lim) out.push({ t: `${a.name} matures`, d: a.maturity });
  });
  S.liabs.forEach(l => {
    if (!l.due) return;
    const d = new Date(now.getFullYear(), now.getMonth(), +l.due);
    if (d < now) d.setMonth(d.getMonth() + 1);
    if (d <= lim) out.push({ t: `${l.name} EMI`, d: localDate(d) });
  });
  return out.sort((a, b) => a.d.localeCompare(b.d));
}
function monthsUntil(ds) {
  if (!ds) return null;
  return Math.ceil((new Date(ds + 'T00:00:00') - new Date()) / (30.44 * 864e5));
}
function insights(sr, ef, dr) {
  const out = [];
  if (sr != null) out.push(sr >= 30 ? `You are saving ${sr}% of income this month. Excellent.`
    : sr >= 15 ? `Saving ${sr}% of income this month. Aim for 30% if you can.`
    : `Saving only ${sr}% this month. Review your largest expense categories.`);
  if (ef != null) out.push(ef >= 6 ? `Emergency fund covers ${ef.toFixed(1)} months of spending.` : `Emergency fund covers ${ef.toFixed(1)} months. Target 6 months.`);
  if (dr != null && dr > 50) out.push(`Liabilities are ${dr}% of your assets. Reducing debt will move net worth most.`);
  S.liabs.forEach(l => {
    if (+l.rate >= 12) out.push(`${l.name} charges ${l.rate}%. Clear it before lower-rate debt.`);
    if (l.emi && l.outstanding && +l.emi <= +l.outstanding * (+l.rate / 1200)) out.push(`EMI on ${l.name} does not cover interest, so the balance will grow.`);
  });
  budgetRows(month).filter(b => b.spent > b.limit).forEach(b => out.push(`Over budget on ${b.cat} by ${F(b.spent - b.limit)} this month.`));
  return out.slice(0, 6);
}

/* ---------- forms ---------- */
function openForm(title, fields, vals, onSave, onDel) {
  fdef = { fields, onSave, onDel };
  $('#dlg').innerHTML = `<div class="dh"><b>${title}</b><button class="btn ghost" data-act="close" aria-label="Close">${svg('plus', 20).replace('<path', '<path transform="rotate(45 12 12)"')}</button></div>
    <div class="db">${fields.map(f => fieldHtml(f, vals[f.k])).join('')}</div>
    <div class="df">${onDel ? `<button class="btn danger" data-act="dodel">Delete</button>` : ''}<span class="grow"></span>
    <button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="save">Save</button></div>`;
  if (!$('#dlg').open) $('#dlg').showModal();
}
function saveForm() {
  const data = {};
  for (const f of fdef.fields) {
    if (f.t === 'btn') continue;
    let v = $('#f_' + f.k).value.trim();
    if (f.t === 'num') v = v === '' ? 0 : +v;
    if (f.req && (v === '' || v === 0)) { toast(`${f.l} is required`); return; }
    data[f.k] = v;
  }
  if (fdef.onSave(data) !== false) $('#dlg').close();
}
function openNew(t) {
  if (t === 'asset') return openAssetPicker();
  const s = SCH[t];
  const vals = t === 'txn' ? { kind: 'out', date: today(), cat: 'Food' } : t === 'liab' ? { type: 'Home loan' } : t === 'asset' ? { type: 'Equity' } : {};
  openForm('Add ' + s.title.toLowerCase(), s.f, vals, d => { S[COL[t]].push({ id: nid(), ...d, priceAt: 0 }); commit(); toast('Added'); });
}
function openEdit(t, id) {
  const it = S[COL[t]].find(x => x.id === id);
  if (!it) return;
  if (t === 'asset') return openAssetForm(it.type, it, d => { Object.assign(it, d); commit(); toast('Saved'); }, () => removeItem(t, id));
  openForm('Edit ' + SCH[t].title.toLowerCase(), SCH[t].f, it, d => { Object.assign(it, d); commit(); toast('Saved'); }, () => removeItem(t, id));
}
function removeItem(t, id) {
  if (!confirm('Delete this entry?')) return;
  S[COL[t]] = S[COL[t]].filter(x => x.id !== id);
  commit(); toast('Deleted');
}
function openBudget() {
  openForm('Monthly budgets', CATS.map(c => ({ k: c, l: c, t: 'num' })), S.budgets, d => {
    S.budgets = Object.fromEntries(Object.entries(d).filter(([, v]) => v > 0));
    commit(); toast('Budgets saved');
  });
}
function openProfile(id) {
  const p = id ? VAULT.profiles.find(x => x.id === id) : null;
  openForm(p ? 'Edit profile' : 'New profile', [
    { k: 'name', l: 'Profile name (e.g. Personal, Family, Business)', req: 1 },
    { k: 'color', l: 'Colour', t: 'sel', o: COLORS } ],
    p ? { name: p.name, color: p.color } : { color: COLORS[VAULT.profiles.length % COLORS.length][0] },
    d => {
      if (p) { p.name = d.name; p.color = d.color; }
      else { const np = { id: nid(), name: d.name, color: d.color, d: EMPTYD() }; VAULT.profiles.push(np); setActive(np.id); }
      commit(); toast(p ? 'Profile updated' : 'Profile created');
    },
    p && VAULT.profiles.length > 1 ? () => {
      if (!confirm(`Delete profile "${p.name}" and all its data?`)) return;
      VAULT.profiles = VAULT.profiles.filter(x => x.id !== p.id);
      setActive(VAULT.profiles[0].id); commit(); toast('Profile deleted');
    } : null);
}

/* ---------- live prices (user-supplied endpoints) ---------- */
/* ---------- backup & security ---------- */
function download(text, name, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function exportVault() {
  download(JSON.stringify({ format: 'nwpro-vault', v: 3, meta: META, box: await seal(VAULT) }), `networth-vault-${today()}.nwx`, 'application/json');
  VAULT.lastBackup = Date.now(); save(); render(); toast('Encrypted backup saved');
}
function restoreVault(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = async () => {
    try {
      const f = JSON.parse(r.result);
      if (f.format !== 'nwpro-vault') throw new Error('format');
      const pw = prompt('Master password used when this backup was made');
      if (!pw) return;
      const k = await derive(pw, unb64(f.meta.salt));
      if ((await open(f.meta.check, k)) !== 'ok') throw new Error('pw');
      VAULT = await open(f.box, k);
      KEY = k; META = f.meta;
      await dbPut('meta', META);
      ensureActive(); commit();
      toast('Vault restored');
    } catch (e) { toast('Wrong password or invalid backup'); }
  };
  r.readAsText(file);
}
function changeMaster() {
  openForm('Change master password', [
    { k: 'pw', l: 'New master password (10+ characters)', t: 'pw', req: 1 },
    { k: 'pw2', l: 'Confirm new password', t: 'pw', req: 1 } ], {}, async d => {
      if (d.pw.length < 10) { toast('Use at least 10 characters'); return false; }
      if (d.pw !== d.pw2) { toast('Passwords do not match'); return false; }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      KEY = await derive(d.pw, salt);
      META = { salt: b64(salt), check: await seal('ok', KEY) };
      await dbPut('meta', META); save(); toast('Master password changed');
    });
}
async function wipe() {
  if (!confirm('Erase ALL profiles and data on this device? This cannot be undone.')) return;
  await dbPut(KEYNAME, null); await dbPut('meta', null);
  location.reload();
}
function lock() {
  KEY = null; VAULT = null; S = null;
  $('#app').hidden = true; $('#dlg').close();
  showGate(); toast('Locked');
}
async function gateAction() {
  const pw = $('#mp').value;
  if (!META) {
    const pw2 = $('#mp2').value;
    if (pw.length < 10) return toast('Use at least 10 characters');
    if (pw !== pw2) return toast('Passwords do not match');
    const salt = crypto.getRandomValues(new Uint8Array(16));
    KEY = await derive(pw, salt);
    META = { salt: b64(salt), check: await seal('ok', KEY) };
    VAULT = { v: 3, active: '', lastBackup: 0, cfg: { priceUrl: '', navUrl: '' },
      profiles: [{ id: nid(), name: 'Personal', color: COLORS[0][0], d: EMPTYD() }] };
    await dbPut('meta', META);
    VAULT.active = VAULT.profiles[0].id;
    await dbPut(KEYNAME, await seal(VAULT));
    return openApp();
  }
  try {
    const k = await derive(pw, unb64(META.salt));
    if ((await open(META.check, k)) !== 'ok') throw new Error('bad');
    KEY = k;
    VAULT = await open(await dbGet(KEYNAME), k);
    openApp();
  } catch (e) {
    $('#mp').value = '';
    const c = $('#gateCard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
    toast('Wrong master password');
  }
}
function showGate() {
  $('#gate').hidden = false;
  $('#mp').value = ''; $('#mp2').value = '';
  $('#gTitle').textContent = META ? 'Unlock NetWorth Pro' : 'Create your secure vault';
  $('#gSub').textContent = META ? 'Enter your master password to open your encrypted data.' : 'Choose a master password. It encrypts everything stored on this device.';
  $('#mp2').hidden = !!META;
  $('#gBtn').textContent = META ? 'Unlock' : 'Create vault';
  setTimeout(() => $('#mp').focus(), 50);
}
function openApp() {
  setTimeout(autoRefresh, 1500);
  ensureActive();
  $('#gate').hidden = true;
  $('#app').hidden = false;
  render();
  save();
}

/* ---------- rendering ---------- */
function row(attrs, left, right) {
  return `<div class="row-i" ${attrs}>${left}<span class="grow"></span><div class="amt">${right}</div></div>`;
}
function iconBox(k) { return `<div class="ico">${svg(k, 20)}</div>`; }
function empty(title, sub, t) {
  return `<div class="card empty">${iconBox('other')}<h2 style="margin-top:14px">${title}</h2><p class="muted">${sub}</p><button class="btn primary" data-act="new" data-t="${t}">Add now</button></div>`;
}
function seg(opts, cur, act) {
  return `<div class="seg">${opts.map(([v, l]) => `<button data-act="${act}" data-r="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
}
function fmtTime(ts) {
  return ts ? new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
}

function dashHtml() {
  if (!S.assets.length && !S.liabs.length && !S.txns.length) {
    return `<div class="card empty">${iconBox('dash')}<h2 style="margin-top:14px">Welcome to ${esc(VAULT.profiles.find(p => p.id === VAULT.active).name)}</h2>
      <p class="muted">Net worth, cash flow and goals come together here. Start with one thing.</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
      <button class="btn primary" data-act="new" data-t="asset">${svg('eq', 18)}Add an asset</button>
      <button class="btn" data-act="new" data-t="liab">${svg('loan', 18)}Add a liability</button>
      <button class="btn" data-act="new" data-t="txn">${svg('flow', 18)}Log a transaction</button></div></div>`;
  }
  const t = totals();
  const cur = monthTxns(ym(new Date())), inc = sumK(cur, 'in'), exp = sumK(cur, 'out'), saved = inc - exp;
  const sr = inc ? Math.round(saved / inc * 100) : null;
  const prev = S.snaps.filter(s => s.date <= ago(30)).pop();
  const chg = prev ? t.NW - prev.nw : null;
  const ef = emergency();
  const dr = t.A ? Math.round(t.L / t.A * 100) : null;
  const rem = reminders();
  const ins = insights(sr, ef, dr);
  return `
  <div class="card hero"><div class="lbl" style="color:rgba(255,255,255,.8)">Net worth</div>
    <div class="big">${F(t.NW)}</div>
    <div class="sub">${chg == null ? '<span class="muted">Trend appears after 30 days of data</span>' : `${chg >= 0 ? '▲' : '▼'} ${F(Math.abs(chg))} over the last 30 days`}</div>
  </div>
  <div class="g">
    <div class="card"><div class="lbl">Assets</div><div class="kv">${F(t.A)}</div></div>
    <div class="card"><div class="lbl">Liabilities</div><div class="kv">${F(t.L)}</div></div>
    <div class="card"><div class="lbl">Savings rate</div><div class="kv ${saved >= 0 ? 'pos' : 'neg'}">${sr == null ? '—' : sr + '%'}</div><div class="sub muted">${F(saved)} this month</div></div>
    <div class="card"><div class="lbl">Emergency fund</div><div class="kv">${ef == null ? '—' : ef.toFixed(1) + ' mo'}</div></div>
    <div class="card"><div class="lbl">Debt to assets</div><div class="kv">${dr == null ? '—' : dr + '%'}</div></div>
  </div>
  <div class="two">
    <div class="card"><div class="gh"><b>Net worth trend</b>${seg([[30, '1M'], [90, '3M'], [365, '1Y'], ['all', 'All']], range, 'range')}</div>
      <div class="cw"><canvas id="cTrend"></canvas></div></div>
    <div class="card"><b>Allocation</b><div class="cw" style="height:230px"><canvas id="cAlloc"></canvas></div></div>
  </div>
  <div class="two">
    <div class="card"><b>Cash flow, last 6 months</b><div class="cw"><canvas id="cFlow"></canvas></div></div>
    <div class="card"><b>Insights</b>${ins.length ? ins.map(x => `<p style="margin:10px 0">${esc(x)}</p>`).join('') : '<p class="muted">Add transactions to unlock insights.</p>'}</div>
  </div>
  <div class="two">
    <div class="card"><b>Upcoming in 30 days</b>${rem.length ? rem.map(r => `<div class="row-i" style="cursor:default"><div class="ico">${svg('cash', 18)}</div><div class="grow">${esc(r.t)}</div><div class="sm muted">${r.d}</div></div>`).join('') : '<p class="muted" style="margin-top:10px">Nothing due soon.</p>'}</div>
    <div class="card"><b>Recent activity</b>${S.txns.length ? [...S.txns].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
      .map(x => row(`data-act="edit" data-t="txn" data-id="${x.id}"`, `<div class="grow"><b>${esc(x.cat)}</b><div class="muted sm">${x.date}</div></div>`,
        `<span class="${x.kind === 'in' ? 'pos' : 'neg'}">${x.kind === 'in' ? '+' : '−'}${F(x.amt)}</span>`)).join('') : '<p class="muted" style="margin-top:10px">No transactions yet.</p>'}</div>
  </div>`;
}

function assetsHtml() {
  if (!S.assets.length) return empty('No assets yet', 'Add bank accounts, funds, stocks, FDs, gold and property.', 'asset');
  const t = totals();
  const groups = ATYPES.map(tp => [tp, S.assets.filter(a => a.type === tp)]).filter(([, l]) => l.length);
  return `<div class="card hero"><div class="lbl" style="color:rgba(255,255,255,.8)">Total assets</div><div class="big">${F(t.A)}</div>
    <div style="margin-top:12px">${groups.map(([tp, l]) => `<span class="tag" style="background:rgba(255,255,255,.18);border-color:transparent;color:#fff">${tp} · ${F(l.reduce((s, a) => s + av(a), 0))}</span>`).join('')}</div></div>` +
    groups.map(([tp, l]) => `<div class="card"><div class="gh"><b>${tp}</b><span class="muted">${F(l.reduce((s, a) => s + av(a), 0))}</span></div>` +
      l.map(a => {
        const live = (a.symbol || a.code) ? `<span class="live">${a.priceAt ? 'LIVE · ' + fmtTime(a.priceAt) : 'NOT UPDATED'}</span>` : '';
        const key = a.symbol ? `${esc(a.symbol)}` : a.code ? `Scheme ${esc(a.code)}` : '';
        return `<div class="row-i" data-act="edit" data-t="asset" data-id="${a.id}">${iconBox(TI[a.type] || 'other')}
          <div class="grow" style="min-width:0"><b>${esc(a.name)}</b>${live}
          <div class="muted sm">${[key, a.units ? `${a.units} units × ${F(a.price)}` : 'Manual value', a.maturity ? 'matures ' + a.maturity : ''].filter(Boolean).join(' · ')}</div></div>
          <div class="amt">${F(av(a))}</div></div>`;
      }).join('') + '</div>').join('');
}

function liabsHtml() {
  if (!S.liabs.length) return empty('No liabilities', 'Add home, car and personal loans or credit cards to see payoff timelines.', 'liab');
  const t = totals(), emi = S.liabs.reduce((s, l) => s + (+l.emi || 0), 0);
  return `<div class="g"><div class="card"><div class="lbl">Outstanding</div><div class="kv">${F(t.L)}</div></div>
    <div class="card"><div class="lbl">Monthly EMI</div><div class="kv">${F(emi)}</div></div></div>
    <div class="card">${S.liabs.map(l => {
      const m = payoffMonths(l);
      const pay = m === Infinity ? '<span class="neg">EMI does not cover interest</span>' : m == null ? '' : `Paid off in ${m} months (≈${(m / 12).toFixed(1)} yrs)`;
      return `<div class="row-i" data-act="edit" data-t="liab" data-id="${l.id}">${iconBox('loan')}
        <div class="grow"><b>${esc(l.name)}</b><div class="muted sm">${esc(l.type)}${l.rate ? ' · ' + l.rate + '% p.a.' : ''}${l.emi ? ' · EMI ' + F(l.emi) : ''}</div><div class="sm">${pay}</div></div>
        <div class="amt">${F(l.outstanding)}</div></div>`;
    }).join('')}</div>`;
}

function catsHtml(cur) {
  const exp = cur.filter(x => x.kind === 'out');
  const total = exp.reduce((s, x) => s + x.amt, 0);
  const cats = {};
  exp.forEach(x => cats[x.cat] = (cats[x.cat] || 0) + x.amt);
  const e = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  return e.length ? e.map(([c, v]) => `<div class="bud"><div class="gh" style="margin:0"><span>${esc(c)}</span><span class="muted sm">${F(v)} · ${Math.round(v / total * 100)}%</span></div><div class="bar"><i style="width:${v / total * 100}%"></i></div></div>`).join('')
    : '<p class="muted">No expenses this month.</p>';
}
function txnList() {
  const list = monthTxns(month).filter(x => !q || (x.cat + ' ' + x.note).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date));
  if (!list.length) return '<p class="muted" style="margin-top:10px">No transactions for this month.</p>';
  return list.map(x => row(`data-act="edit" data-t="txn" data-id="${x.id}"`,
    `<div class="grow"><b>${esc(x.cat)}</b><div class="muted sm">${x.date}${x.note ? ' · ' + esc(x.note) : ''}</div></div>`,
    `<span class="${x.kind === 'in' ? 'pos' : 'neg'}">${x.kind === 'in' ? '+' : '−'}${F(x.amt)}</span>`)).join('');
}
function cashHtml() {
  const cur = monthTxns(month), inc = sumK(cur, 'in'), exp = sumK(cur, 'out'), sv = inc - exp;
  const rows = budgetRows(month);
  return `<div class="card toolbar"><input type="month" id="mon" value="${month}" style="min-height:44px"><span class="grow"></span><span class="muted sm">Showing selected month</span></div>
  <div class="g"><div class="card"><div class="lbl">Income</div><div class="kv pos">${F(inc)}</div></div>
    <div class="card"><div class="lbl">Expenses</div><div class="kv neg">${F(exp)}</div></div>
    <div class="card"><div class="lbl">Saved</div><div class="kv ${sv >= 0 ? 'pos' : 'neg'}">${F(sv)}</div><div class="sub muted">${inc ? Math.round(sv / inc * 100) : 0}% savings rate</div></div></div>
  <div class="two">
    <div class="card"><div class="gh"><b>Budgets</b><button class="btn sm" data-act="budget">Edit budgets</button></div>
      ${rows.length ? rows.map(b => {
        const p = b.limit ? Math.min(100, b.spent / b.limit * 100) : 0;
        const cls = b.spent > b.limit ? 'bad' : p > 80 ? 'warn' : '';
        return `<div class="bud"><div class="gh" style="margin:0"><span>${esc(b.cat)}</span><span class="muted sm">${F(b.spent)} of ${F(b.limit)}</span></div><div class="bar"><i class="${cls}" style="width:${p}%"></i></div></div>`;
      }).join('') : '<p class="muted">Set monthly limits per category to track spending.</p>'}
    </div>
    <div class="card"><b>Spending by category</b><div style="margin-top:12px">${catsHtml(cur)}</div></div>
  </div>
  <div class="card"><div class="gh"><b>Transactions</b><input id="q" placeholder="Search category or note" value="${esc(q)}" style="max-width:280px"></div>
    <div id="txnList">${txnList()}</div></div>`;
}
function goalsHtml() {
  if (!S.goals.length) return empty('No goals yet', 'Set targets such as an emergency fund, a home down payment or retirement.', 'goal');
  return `<div class="g">${S.goals.map(g => {
    const pct = g.target ? Math.min(100, g.saved / g.target * 100) : 0;
    const m = monthsUntil(g.date);
    const need = m > 0 ? (g.target - g.saved) / m : null;
    let note;
    if (g.saved >= g.target) note = `<span class="pos">Goal reached</span>`;
    else if (m == null) note = `<span class="muted">Add a target date to see the monthly plan</span>`;
    else if (m <= 0) note = `<span class="neg">Target date has passed</span>`;
    else note = `Save <b>${F(need)}</b> a month for ${m} months`;
    return `<div class="card" data-act="edit" data-t="goal" data-id="${g.id}" style="cursor:pointer">
      <div class="gh" style="margin-bottom:4px"><b>${esc(g.name)}</b><span class="muted sm">${Math.round(pct)}%</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="sm muted">${F(g.saved)} of ${F(g.target)}${g.date ? ' · by ' + g.date : ''}</div>
      <div class="sm" style="margin-top:10px">${note}</div></div>`;
  }).join('')}</div>`;
}
function toolsHtml() {
  return `<div class="two" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
  <div class="card"><b>Loan EMI</b><div style="margin-top:14px">
    <div class="calc-in"><label>Loan amount</label><input id="e_p" type="number" value="2000000"></div>
    <div class="calc-in"><label>Interest % p.a.</label><input id="e_r" type="number" step="any" value="8.5"></div>
    <div class="calc-in"><label>Tenure (years)</label><input id="e_y" type="number" value="20"></div>
    <div class="out"><span>Monthly EMI</span><b id="e_emi"></b></div>
    <div class="out"><span>Total interest</span><b id="e_int"></b></div>
    <div class="out"><span>Total payable</span><b id="e_tot"></b></div></div></div>
  <div class="card"><b>SIP</b><div style="margin-top:14px">
    <div class="calc-in"><label>Monthly investment</label><input id="s_m" type="number" value="10000"></div>
    <div class="calc-in"><label>Expected return % p.a.</label><input id="s_r" type="number" step="any" value="12"></div>
    <div class="calc-in"><label>Years</label><input id="s_y" type="number" value="15"></div>
    <div class="out"><span>Invested</span><b id="s_inv"></b></div>
    <div class="out"><span>Gains</span><b id="s_gain"></b></div>
    <div class="out"><span>Future value</span><b id="s_fv"></b></div></div></div>
  <div class="card"><b>FD maturity</b><div style="margin-top:14px">
    <div class="calc-in"><label>Deposit amount</label><input id="f_p" type="number" value="500000"></div>
    <div class="calc-in"><label>Interest % p.a. (quarterly compounding)</label><input id="f_r" type="number" step="any" value="7.1"></div>
    <div class="calc-in"><label>Tenure (years)</label><input id="f_y" type="number" value="5"></div>
    <div class="out"><span>Maturity amount</span><b id="f_mat"></b></div>
    <div class="out"><span>Interest earned</span><b id="f_int"></b></div></div></div>
  </div>`;
}
function calc() {
  const v = id => +$('#' + id).value || 0;
  const P = v('e_p'), r = v('e_r') / 1200, n = v('e_y') * 12;
  const emi = r ? P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : P / n;
  $('#e_emi').textContent = F(emi); $('#e_int').textContent = F(emi * n - P); $('#e_tot').textContent = F(emi * n);
  const m = v('s_m'), i = v('s_r') / 1200, sn = v('s_y') * 12;
  const fv = i ? m * ((Math.pow(1 + i, sn) - 1) / i) * (1 + i) : m * sn;
  $('#s_inv').textContent = F(m * sn); $('#s_gain').textContent = F(fv - m * sn); $('#s_fv').textContent = F(fv);
  const fp = v('f_p'), mat = fp * Math.pow(1 + v('f_r') / 400, v('f_y') * 4);
  $('#f_mat').textContent = F(mat); $('#f_int').textContent = F(mat - fp);
}
function settingsHtml() {
  const c = CFG(), th = getTheme(), ep = VAULT.cfg || {};
  const stale = !VAULT.lastBackup ? 'No backup yet' : `Last backup ${fmtTime(VAULT.lastBackup)}`;
  const sel = (k, opts) => `<select data-cfg="${k}">${opts.map(([v, l]) => `<option value="${esc(v)}"${String(c[k]) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const themes = [['system', 'System'], ['light', 'Light'], ['dark', 'Dark'], ['amoled', 'AMOLED']]
    .map(([v, l]) => `<button class="tbtn ${th === v ? 'on' : ''}" data-act="theme" data-r="${v}"><span class="sw sw-${v}"></span>${l}</button>`).join('');
  return `<div class="two"><div>
    <div class="card"><b>Appearance</b><p class="muted sm" style="margin:6px 0 12px">Saved on this device and applied on the unlock screen too.</p><div class="themes">${themes}</div></div>
    <div class="card"><b>Regional</b>
      <div class="fld"><label>Currency</label>${sel('currency', [['INR', 'Indian rupee (₹)'], ['USD', 'US dollar ($)'], ['EUR', 'Euro (€)'], ['GBP', 'Pound (£)'], ['AED', 'UAE dirham (AED)'], ['SGD', 'Singapore dollar (S$)']])}</div>
      <div class="fld"><label>Number format</label>${sel('locale', [['en-IN', 'Lakh / crore (1,00,000)'], ['en-US', 'Thousands (100,000)']])}</div></div>
    <div class="card"><b>Security</b>
      <div class="fld"><label>Auto-lock after idle</label>${sel('lockMin', [[5, '5 minutes'], [10, '10 minutes'], [30, '30 minutes'], [0, 'Never']])}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-act="change-pw">${svg('lock', 18)}Change master password</button><button class="btn" data-act="lock">Lock now</button></div></div>
    <div class="card"><b>Profiles</b><p class="muted sm" style="margin:6px 0 12px">Each profile keeps its own data. Switch from the strip at the top.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-act="prof-new">${svg('plus', 18)}New profile</button><button class="btn" data-act="prof-edit" data-id="${VAULT.active}">Edit current profile</button></div></div>
  </div><div>
    <div class="card"><b>Reports</b><p class="muted sm" style="margin:6px 0 12px">Creates a PDF of the current profile: summary, assets, liabilities, goals, 12-month cash flow and recent transactions. Built on this device and never uploaded. Pick "Save as PDF" in the print dialog.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" data-act="pdf">Export PDF report</button><button class="btn" data-act="export-csv">Export CSV</button></div></div>
    <div class="card"><b>Encrypted backup</b><p class="muted sm" style="margin:6px 0 12px">${stale}. Backups are encrypted and need the master password to restore.</p>
      <div class="fld"><label>Backup reminder</label>${sel('backupDays', [[7, 'Every 7 days'], [30, 'Every 30 days'], [90, 'Every 90 days']])}</div>
      <button class="btn primary" data-act="export-vault">Export encrypted backup</button>
      <div class="fld" style="margin-top:14px"><label>Restore from backup (.nwx)</label><input type="file" accept=".nwx,application/json" data-act="restore-vault"></div></div>
    <div class="card"><b>Live prices</b>
      <p class="muted sm" style="margin:6px 0 12px">Mutual fund NAVs are fetched automatically from mfapi.in. Stock prices need an endpoint you control. Use {key} for the symbol or scheme code. It must return JSON with <code>price</code> (stocks) or <code>nav</code> (funds). Only the symbol or code is sent, never amounts or names.</p>
      <div class="fld"><label>Stock search endpoint</label><input id="cfgS" placeholder="https://your-proxy.example/search?q={q}" value="${esc(ep.stockSearchUrl || '')}"></div>
      <div class="fld"><label>Stock price endpoint</label><input id="cfgP" placeholder="https://your-proxy.example/quote/{key}" value="${esc(ep.priceUrl || '')}"></div>
      <div class="fld"><label>Mutual fund NAV endpoint</label><input id="cfgN" placeholder="https://your-proxy.example/nav/{key}" value="${esc(ep.navUrl || '')}"></div>
      <button class="btn" data-act="save-cfg">Save endpoints</button></div>
    <div class="card"><b>Import</b><div class="fld"><label>Transactions CSV (date, in/out, category, amount, note)</label><input type="file" accept=".csv,text/csv" data-act="import-csv"></div></div>
    <div class="card"><b>Erase device data</b><p class="muted sm" style="margin:6px 0 12px">Removes all profiles and encrypted data stored in this browser.</p><button class="btn danger" data-act="wipe">Erase everything</button></div>
  </div></div>`;
}

const VIEWS = { dash: dashHtml, assets: assetsHtml, liabs: liabsHtml, cash: cashHtml, goals: goalsHtml, tools: toolsHtml, settings: settingsHtml };
const SUBS = { dash: 'Overview of your wealth', assets: 'Funds, stocks, FDs, gold and property', liabs: 'Loans, EMIs and credit', cash: 'Income, spending and budgets', goals: 'Track progress toward what matters', tools: 'Quick calculators', settings: 'Security, backup and data' };

function mk(name, el, cfg) {
  if (!el) return;
  charts[name] && charts[name].destroy();
  cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false }, cfg.options);
  charts[name] = new Chart(el, cfg);
}
function drawCharts() {
  if (typeof Chart === 'undefined') return;
  Chart.defaults.color = matchMedia('(prefers-color-scheme: dark)').matches ? '#8b93a7' : '#6b7280';
  const cut = range === 'all' ? '0000' : ago(range);
  const sn = S.snaps.filter(s => s.date >= cut);
  mk('trend', $('#cTrend'), { type: 'line', data: { labels: sn.map(s => s.date.slice(5)), datasets: [{
    data: sn.map(s => s.nw), borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,.12)', fill: true, tension: .35, pointRadius: sn.length > 40 ? 0 : 3 }] },
    options: { plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: v => K(v) } }, x: { grid: { display: false } } } } });
  const g = {};
  S.assets.forEach(a => g[a.type] = (g[a.type] || 0) + av(a));
  mk('alloc', $('#cAlloc'), { type: 'doughnut', data: { labels: Object.keys(g), datasets: [{ data: Object.values(g),
    backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#84cc16', '#ec4899', '#94a3b8'], borderWidth: 0 }] },
    options: { cutout: '68%', plugins: { legend: { position: 'bottom' } } } });
  const labels = [], inc = [], exp = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    const tx = monthTxns(ym(d));
    labels.push(d.toLocaleString('en-IN', { month: 'short' }));
    inc.push(sumK(tx, 'in')); exp.push(sumK(tx, 'out'));
  }
  mk('flow', $('#cFlow'), { type: 'bar', data: { labels, datasets: [
    { label: 'Income', data: inc, backgroundColor: '#10b981', borderRadius: 6 },
    { label: 'Expenses', data: exp, backgroundColor: '#f43f5e', borderRadius: 6 }] },
    options: { plugins: { legend: { position: 'bottom' } }, scales: { y: { ticks: { callback: v => K(v) } }, x: { grid: { display: false } } } } });
}
function render() {
  if (!S) return;
  const p = VAULT.profiles.find(x => x.id === VAULT.active);
  $('#strip').innerHTML = VAULT.profiles.map(x => `<button class="pchip ${x.id === VAULT.active ? 'on' : ''}" data-act="switch" data-id="${x.id}"><span class="av" style="background:${x.color}">${esc(x.name[0] || '?').toUpperCase()}</span>${esc(x.name)}</button>`).join('')
    + `<button class="pchip add" data-act="prof-new">${svg('plus', 16)}New</button>`
    + `<button class="pchip add" data-act="prof-edit" data-id="${p.id}">Edit profile</button>`;
  $$('[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === route));
  const r = ROUTES.find(x => x[0] === route);
  $('#ttl').textContent = r[1];
  $('#sub').textContent = SUBS[route];
  const at = ADD[route];
  $('#addBtn').hidden = !at;
  $('#addBtn').dataset.t = at || '';
  $('#refreshBtn').hidden = !['assets', 'dash'].includes(route);
  const t = totals();
  const old = VAULT.lastBackup && Date.now() - VAULT.lastBackup < CFG().backupDays * 864e5;
  $('#banner').innerHTML = (!old && S.assets.length + S.liabs.length + S.txns.length > 0 && route !== 'settings')
    ? `<div class="banner">${svg('lock', 18)}<span class="grow">Back up your encrypted vault. ${VAULT.lastBackup ? 'Last backup is due.' : 'You have never made a backup.'}</span><button class="btn sm" data-act="export-vault">Back up now</button></div>` : '';
  $('#view').innerHTML = VIEWS[route]();
  if (route === 'dash') drawCharts();
  if (route === 'tools') calc();
}

/* ---------- files ---------- */
function csvCell(v) { return `"${String(v ?? '').replace(/"/g, '""')}"`; }
function parseCsv(t) {
  const rows = []; let row = [], f = '', inQ = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (inQ) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else inQ = false; } else f += c; }
    else if (c === '"') inQ = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
function exportCsv() {
  const lines = [['date', 'type', 'category', 'amount', 'note'].map(csvCell).join(',')]
    .concat([...S.txns].sort((a, b) => a.date.localeCompare(b.date)).map(x => [x.date, x.kind, x.cat, x.amt, x.note].map(csvCell).join(',')));
  download(lines.join('\n'), 'transactions.csv', 'text/csv');
}
function importCsv(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    let added = 0;
    parseCsv(r.result).forEach(row => {
      const [date, type, cat, amt, note] = row.map(x => (x || '').trim());
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      const a = Math.abs(+amt);
      if (!a) return;
      S.txns.push({ id: nid(), date, kind: /^in/i.test(type) ? 'in' : 'out', cat: cat || 'Other', amt: a, note: note || '' });
      added++;
    });
    commit(); toast(`Imported ${added} transactions`);
  };
  r.readAsText(file);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (go) { route = go.dataset.go; render(); window.scrollTo(0, 0); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const { act, t, id, r } = el.dataset;
  switch (act) {
    case 'gate': gateAction(); break;
    case 'lock': lock(); break;
    case 'switch': setActive(id); save(); render(); window.scrollTo(0, 0); break;
    case 'prof-new': openProfile(null); break;
    case 'prof-edit': openProfile(id); break;
    case 'new': if (t) openNew(t); break;
    case 'edit': openEdit(t, id); break;
    case 'close': $('#dlg').close(); break;
    case 'save': saveForm(); break;
    case 'dodel': if (fdef && fdef.onDel) fdef.onDel(); $('#dlg').close(); break;
    case 'budget': openBudget(); break;
    case 'range': range = r === 'all' ? 'all' : +r; render(); break;
    case 'refresh': refreshPrices(); break;
    case 'change-pw': changeMaster(); break;
    case 'export-vault': exportVault(); break;
    case 'export-csv': exportCsv(); break;
    case 'save-cfg': VAULT.cfg = Object.assign(VAULT.cfg || {}, { stockSearchUrl: $('#cfgS').value.trim(), priceUrl: $('#cfgP').value.trim(), navUrl: $('#cfgN').value.trim() }); save(); toast('Endpoints saved'); break;
    case 'wipe': wipe(); break;
    case 'theme': setTheme(r); render(); break;
    case 'pdf': exportPdf(); break;
    case 'pick-type': openAssetForm(r, {}, d => { S.assets.push({ id: nid(), ...d, priceAt: d.price && (d.symbol || d.code) ? Date.now() : 0 }); commit(); toast('Added'); }); break;
    case 'pick-lk': pickLookup(el); break;
    case 'fetch-price': fetchPriceInForm(el.dataset.kind); break;
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset && el.dataset.autoprice) { fetchPriceInForm(el.dataset.autoprice); return; }
  if (el.dataset.cfg) { if (!VAULT) return; VAULT.cfg = Object.assign(VAULT.cfg || {}, { [el.dataset.cfg]: ['lockMin', 'backupDays'].includes(el.dataset.cfg) ? +el.value : el.value }); save(); render(); toast('Setting saved'); return; }
  if (el.id === 'mon') { month = el.value || month; render(); return; }
  if (el.dataset.act === 'import-csv') importCsv(el.files[0]);
  if (el.dataset.act === 'restore-vault') restoreVault(el.files[0]);
});
document.addEventListener('input', e => {
  if (e.target.dataset && e.target.dataset.lookup) { lookupInput(e.target); return; }
  if (e.target.id === 'q') { q = e.target.value; const l = $('#txnList'); if (l) l.innerHTML = txnList(); }
  else if (route === 'tools' && e.target.closest('#view')) calc();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target.id === 'mp' || e.target.id === 'mp2')) gateAction();
});
['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => lastAct = Date.now(), { passive: true }));
setInterval(() => { const m = CFG().lockMin; if (KEY && m && Date.now() - lastAct > m * 6e4) lock(); }, 15000);

(async function init() {
  applyTheme();
  $('#navS').innerHTML = ROUTES.map(([k, l, i]) => `<button class="navbtn" data-go="${k}">${svg(i, 19)}${l}</button>`).join('');
  $('#navB').innerHTML = ROUTES.slice(0, 5).concat([ROUTES[6]]).map(([k, l, i]) => `<button data-go="${k}">${svg(i, 22)}<span>${l}</span></button>`).join('');
  $('#icLock').innerHTML = svg('lock', 19);
  $('#icRef').innerHTML = svg('refresh', 16);
  $('#icPlus').innerHTML = svg('plus', 16);
  try { META = (await dbGet('meta')) || null; } catch (e) { META = null; }
  showGate();
})();

/* ---------- v4: config, PDF report, service worker ---------- */
function CFG() {
  return Object.assign({ currency: 'INR', locale: 'en-IN', lockMin: 10, backupDays: 30, priceUrl: '', navUrl: '' }, VAULT ? (VAULT.cfg || {}) : {});
}
const REPORT_CSS = `@page{size:A4;margin:14mm}
body{font:12px/1.45 system-ui,Arial,sans-serif;color:#111827;margin:0}
header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #4f46e5;padding-bottom:10px}
h1{margin:0;font-size:22px}h2{font-size:13px;margin:18px 0 6px;color:#4f46e5;page-break-after:avoid;text-transform:uppercase;letter-spacing:.04em}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0}
.kpis div{border:1px solid #e5e7eb;border-radius:8px;padding:8px}
.kpis span{display:block;color:#6b7280;font-size:10px;text-transform:uppercase}
.kpis b{font-size:14px}
table{width:100%;border-collapse:collapse;margin-bottom:6px}
tr{page-break-inside:avoid}
th{background:#f3f4f6;text-align:left;padding:5px;font-size:10.5px;color:#374151}
td{border-bottom:1px solid #eef0f3;padding:5px}
td.r{text-align:right;white-space:nowrap}
.muted{color:#6b7280}.badge{font-weight:700;color:#4f46e5}
footer{margin-top:18px;color:#6b7280;font-size:10px;border-top:1px solid #e5e7eb;padding-top:8px}`;

function reportHtml() {
  const t = totals(), p = VAULT.profiles.find(x => x.id === VAULT.active);
  const cur = monthTxns(ym(new Date())), inc = sumK(cur, 'in'), exp = sumK(cur, 'out');
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    const tx = monthTxns(ym(d));
    months.push({ label: d.toLocaleString(CFG().locale, { month: 'short', year: '2-digit' }), inc: sumK(tx, 'in'), exp: sumK(tx, 'out') });
  }
  const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.join('') : `<tr><td colspan="${head.length}" class="muted">None</td></tr>`}</tbody></table>`;
  const row = (vals, right = []) => `<tr>${vals.map((v, i) => `<td${right.includes(i) ? ' class="r"' : ''}>${v}</td>`).join('')}</tr>`;
  const kv = (l, v) => `<div><span>${l}</span><b>${v}</b></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(p.name)} - NetWorth report</title><style>${REPORT_CSS}</style></head><body>
<header><div><h1>${esc(p.name)}</h1><div class="muted">Net worth report, ${today()}</div></div><div class="badge">NetWorth Pro</div></header>
<section class="kpis">${kv('Net worth', F(t.NW))}${kv('Assets', F(t.A))}${kv('Liabilities', F(t.L))}${kv('Saved this month', F(inc - exp))}</section>
<h2>Assets</h2>${table(['Name', 'Type', 'Ref', 'Units', 'Price', 'Value', 'Updated'], S.assets.map(a => row([esc(a.name), esc(a.type), esc(a.symbol || a.code || '—'), esc(a.units || '—'), a.price ? F(a.price) : '—', F(av(a)), a.priceAt ? esc(fmtTime(a.priceAt)) : 'Manual'], [3, 4, 5])))}
<h2>Liabilities</h2>${table(['Name', 'Type', 'Outstanding', 'EMI', 'Rate', 'Payoff'], S.liabs.map(l => { const m = payoffMonths(l); return row([esc(l.name), esc(l.type), F(l.outstanding), F(l.emi), l.rate ? esc(l.rate) + '%' : '—', m === Infinity ? 'EMI below interest' : m == null ? '—' : m + ' months'], [2, 3, 4]); }))}
<h2>Goals</h2>${table(['Goal', 'Saved', 'Target', 'Progress', 'Target date'], S.goals.map(g => row([esc(g.name), F(g.saved), F(g.target), Math.round(g.target ? Math.min(100, g.saved / g.target * 100) : 0) + '%', esc(g.date || '—')], [1, 2, 3])))}
<h2>Monthly cash flow, last 12 months</h2>${table(['Month', 'Income', 'Expenses', 'Saved'], months.map(m => row([esc(m.label), F(m.inc), F(m.exp), F(m.inc - m.exp)], [1, 2, 3])))}
<h2>Recent transactions</h2>${table(['Date', 'Category', 'Note', 'Amount'], [...S.txns].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 200).map(x => row([esc(x.date), esc(x.cat), esc(x.note || ''), (x.kind === 'in' ? '+' : '−') + F(x.amt)], [3])))}
<footer>Generated on this device from data entered by the user. Live prices reflect the last refresh. Not financial advice.</footer>
</body></html>`;
}
function exportPdf() {
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  document.body.appendChild(f);
  const d = f.contentDocument;
  d.open(); d.write(reportHtml()); d.close();
  toast('Choose "Save as PDF" in the print dialog');
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 300);
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- v5: type-specific asset entry, automatic stock and fund prices ---------- */
const MF_SEARCH = 'https://api.mfapi.in/mf/search?q={q}';
const MF_LATEST = 'https://api.mfapi.in/mf/{key}/latest';
const AF = {
  'Equity': [
    { k: 'name', l: 'Company name (type to search)', req: 1, t: 'lookup', kind: 'stock' },
    { k: 'symbol', l: 'NSE symbol', req: 1, auto: 'stock' },
    { k: 'units', l: 'Shares held', t: 'num', req: 1 },
    { k: 'cost', l: 'Average buy price', t: 'num' },
    { k: 'price', l: 'Current price (fetched automatically)', t: 'num' },
    { k: '_fetch', l: 'Fetch latest price', t: 'btn', kind: 'stock' },
    { k: 'notes', l: 'Notes' } ],
  'Mutual fund': [
    { k: 'name', l: 'Fund name (type to search)', req: 1, t: 'lookup', kind: 'mf' },
    { k: 'code', l: 'AMFI scheme code', req: 1, auto: 'mf' },
    { k: 'units', l: 'Units held', t: 'num', req: 1 },
    { k: 'cost', l: 'Average NAV paid', t: 'num' },
    { k: 'price', l: 'Latest NAV (fetched automatically)', t: 'num' },
    { k: '_fetch', l: 'Fetch latest NAV', t: 'btn', kind: 'mf' },
    { k: 'notes', l: 'Notes' } ],
  'FD': [
    { k: 'name', l: 'Bank and FD reference', req: 1 },
    { k: 'value', l: 'Principal', t: 'num', req: 1 },
    { k: 'rate', l: 'Interest % p.a.', t: 'num' },
    { k: 'start', l: 'Start date', t: 'date' },
    { k: 'maturity', l: 'Maturity date', t: 'date' },
    { k: 'notes', l: 'Notes' } ],
  'EPF/PPF/NPS': [
    { k: 'name', l: 'Scheme (EPF, PPF or NPS)', req: 1 },
    { k: 'value', l: 'Current balance', t: 'num', req: 1 },
    { k: 'rate', l: 'Interest % p.a.', t: 'num' },
    { k: 'notes', l: 'Notes' } ],
  'Gold': [
    { k: 'name', l: 'Description (coins, jewellery, SGB)', req: 1 },
    { k: 'units', l: 'Grams', t: 'num', req: 1 },
    { k: 'price', l: 'Price per gram today', t: 'num' },
    { k: 'notes', l: 'Notes' } ],
  'Crypto': [
    { k: 'name', l: 'Coin name', req: 1 },
    { k: 'symbol', l: 'Ticker (e.g. BTC)' },
    { k: 'units', l: 'Quantity', t: 'num', req: 1 },
    { k: 'price', l: 'Price per coin', t: 'num' },
    { k: 'notes', l: 'Notes' } ],
  'Real estate': [
    { k: 'name', l: 'Property name or location', req: 1 },
    { k: 'value', l: 'Current estimated value', t: 'num', req: 1 },
    { k: 'cost', l: 'Purchase price', t: 'num' },
    { k: 'notes', l: 'Notes' } ],
  'Cash': [
    { k: 'name', l: 'Account name', req: 1 },
    { k: 'value', l: 'Balance', t: 'num', req: 1 },
    { k: 'rate', l: 'Interest % p.a.', t: 'num' },
    { k: 'notes', l: 'Notes' } ],
  'Other': [
    { k: 'name', l: 'Name', req: 1 },
    { k: 'value', l: 'Current value', t: 'num', req: 1 },
    { k: 'notes', l: 'Notes' } ]
};

function fieldHtml(f, v) {
  const id = 'f_' + f.k;
  if (f.t === 'hidden') return `<input type="hidden" id="${id}" value="${esc(v ?? '')}">`;
  if (f.t === 'btn') return `<div class="fld"><button type="button" class="btn sm" data-act="fetch-price" data-kind="${f.kind}">${svg('refresh', 16)}${esc(f.l)}</button></div>`;
  const lbl = `<label for="${id}">${esc(f.l)}</label>`;
  if (f.t === 'sel') {
    const opts = f.o.map(o => Array.isArray(o) ? o : [o, o]);
    const cur = v ?? opts[0][0];
    return `<div class="fld">${lbl}<select id="${id}">${opts.map(([a, b]) =>
      `<option value="${esc(a)}"${String(a) === String(cur) ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></div>`;
  }
  if (f.t === 'lookup') {
    return `<div class="fld">${lbl}<input id="${id}" type="text" autocomplete="off" data-lookup="${f.kind}" data-key="${f.k}" value="${esc(v ?? '')}" placeholder="Start typing to search">
      <div class="lk-res" id="res_${f.k}" data-k="${f.k}"></div></div>`;
  }
  const type = f.t === 'num' ? 'number' : f.t === 'date' ? 'date' : f.t === 'pw' ? 'password' : 'text';
  const extra = f.t === 'num' ? ' step="any" inputmode="decimal"' : '';
  const auto = f.auto ? ` data-autoprice="${f.auto}"` : '';
  return `<div class="fld">${lbl}<input id="${id}" type="${type}"${extra}${auto} value="${esc(v ?? '')}"></div>`;
}

function openAssetPicker() {
  $('#dlg').innerHTML = `<div class="dh"><b>What would you like to add?</b><button class="btn ghost" data-act="close" aria-label="Close">${svg('plus', 20).replace('<path', '<path transform="rotate(45 12 12)"')}</button></div>
    <div class="db"><div class="tiles">${ATYPES.map(t => `<button class="tile" data-act="pick-type" data-r="${esc(t)}">${iconBox(TI[t])}<span>${esc(t)}</span></button>`).join('')}</div></div>`;
  if (!$('#dlg').open) $('#dlg').showModal();
}
function openAssetForm(type, vals, onSave, onDel) {
  const fields = [{ k: 'type', t: 'hidden' }, ...AF[type]];
  openForm(`${vals.id ? 'Edit' : 'Add'} ${type}`, fields, { ...vals, type }, onSave, onDel);
}

async function fetchPrice(kind, key) {
  const cfg = VAULT && VAULT.cfg ? VAULT.cfg : {};
  const url = kind === 'mf' ? (cfg.navUrl || MF_LATEST) : cfg.priceUrl;
  if (!url || !key) return null;
  try {
    const j = await (await fetch(url.replace('{key}', encodeURIComponent(key)))).json();
    const p = +(j.price ?? j.nav ?? (j.data && j.data[0] && j.data[0].nav));
    return p > 0 ? p : null;
  } catch (e) { return null; }
}
async function fetchPriceInForm(kind) {
  const el = $(kind === 'mf' ? '#f_code' : '#f_symbol');
  const key = el ? el.value.trim() : '';
  if (!key) return toast(kind === 'mf' ? 'Pick a fund or enter its scheme code' : 'Enter the NSE symbol first');
  toast('Fetching latest price…');
  const p = await fetchPrice(kind, key);
  if (p) { $('#f_price').value = p; toast('Price updated'); }
  else toast('Price unavailable. Check the code or symbol.');
}

let lkTimer = null, lkResults = [];
function lookupInput(inp) {
  clearTimeout(lkTimer);
  const q = inp.value.trim(), box = $('#res_' + inp.dataset.key);
  if (!box) return;
  if (q.length < 3) { box.innerHTML = ''; return; }
  lkTimer = setTimeout(() => lookup(inp.dataset.lookup, inp.dataset.key, q), 350);
}
async function lookup(kind, key, q) {
  const box = $('#res_' + key);
  if (!box) return;
  box.innerHTML = '<div class="muted sm lk-msg">Searching…</div>';
  try {
    let items;
    if (kind === 'mf') {
      const j = await (await fetch(MF_SEARCH.replace('{q}', encodeURIComponent(q)))).json();
      items = (j || []).slice(0, 8).map(x => ({ kind, label: x.schemeName, sub: 'Scheme ' + x.schemeCode, code: String(x.schemeCode), symbol: '' }));
    } else {
      const url = (VAULT.cfg || {}).stockSearchUrl;
      if (!url) { box.innerHTML = '<div class="muted sm lk-msg">Stock search needs an endpoint. Set it in Settings, or type the NSE symbol below.</div>'; return; }
      const j = await (await fetch(url.replace('{q}', encodeURIComponent(q)))).json();
      items = (j || []).slice(0, 8).map(x => ({ kind, label: x.name || x.symbol, sub: x.symbol, symbol: x.symbol, code: '' }));
    }
    lkResults = items;
    box.innerHTML = items.length
      ? items.map((it, i) => `<button type="button" class="lk-item" data-act="pick-lk" data-i="${i}"><b>${esc(it.label)}</b><span class="muted sm">${esc(it.sub)}</span></button>`).join('')
      : '<div class="muted sm lk-msg">No matches</div>';
  } catch (e) {
    box.innerHTML = '<div class="muted sm lk-msg">Search is unavailable right now. Type the value directly.</div>';
  }
}
async function pickLookup(el) {
  const box = el.closest('.lk-res'), k = box.dataset.k, it = lkResults[+el.dataset.i];
  if (!it) return;
  $('#f_' + k).value = it.label;
  if (it.kind === 'mf') $('#f_code').value = it.code; else $('#f_symbol').value = it.symbol;
  box.innerHTML = '';
  const p = await fetchPrice(it.kind, it.kind === 'mf' ? it.code : it.symbol);
  if (p) { $('#f_price').value = p; toast('Latest price loaded'); }
  else toast('Selected. The price will load once the endpoint responds.');
}

async function refreshPrices(silent = false) {
  const L = S.assets.filter(a => a.symbol || a.code);
  if (!L.length) { if (!silent) toast('Add a stock symbol or fund code first'); return; }
  let ok = 0, fail = 0;
  for (const a of L) {
    const isMF = !!a.code && !a.symbol;
    const p = await fetchPrice(isMF ? 'mf' : 'stock', isMF ? a.code : a.symbol);
    if (p) { a.price = p; a.priceAt = Date.now(); if (!a.units) a.value = p; ok++; }
    else fail++;
  }
  commit();
  if (!silent || ok) toast(`Updated ${ok}${fail ? `, ${fail} failed` : ''}`);
}
function autoRefresh() {
  if (!KEY || !S || !VAULT) return;
  if (Date.now() - (VAULT.lastAuto || 0) < 6 * 36e5) return;
  if (!S.assets.some(a => a.code || a.symbol)) return;
  VAULT.lastAuto = Date.now();
  refreshPrices(true);
}
setInterval(autoRefresh, 10 * 6e4);
