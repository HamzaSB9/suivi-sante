'use strict';
const APP_VERSION = '2026.12.13-4';
/* Suivi Santé : application locale, toutes les données restent sur l'appareil (IndexedDB). */

// ---------- Référentiels ----------
const EVENT_TYPES = {
  vomi:      { label: 'Vomi',          color: '#e5484d' },
  regurg:    { label: 'Régurgitation', color: '#f5a524' },
  hautcoeur: { label: 'Haut-le-cœur',  color: '#f76b15' },
  toux:      { label: 'Toux',          color: '#3e63dd' },
  selles:    { label: 'Selles',        color: '#8d5b3d' },
  gaz:       { label: 'Gaz',           color: '#8e8c99' },
  fievre:    { label: 'Fièvre',        color: '#d6409f' },
  autre:     { label: 'Autre',         color: '#6e56cf' },
};
const PERIOD_TYPES = {
  encombre: { label: 'Encombré',         color: '#9ba1a6' },
  gastro:   { label: 'Gastro',           color: '#30a46c' },
  dents:    { label: 'Dents',            color: '#8e4ec6' },
  rhume:    { label: 'Rhume / nez',      color: '#12a594' },
  epidemie: { label: 'Épidémie crèche',  color: '#e2a336' },
  autre:    { label: 'Autre période',    color: '#6e56cf' },
};
const MEDICAL_TYPES = {
  rdv:       { label: 'Rendez-vous',          icon: 'steth' },
  appel:     { label: 'Appel (15, médecin)',  icon: 'phone' },
  kine:      { label: 'Kiné',                 icon: 'wind' },
  trt_debut: { label: 'Début de traitement',  icon: 'pill' },
  trt_fin:   { label: 'Fin de traitement',    icon: 'ban' },
  lait:      { label: 'Changement de lait',   icon: 'bottle' },
  mesure:    { label: 'Taille / poids',       icon: 'ruler' },
  note:      { label: 'Note',                 icon: 'pen' },
};
const SLOTS = [
  ['nuit', 'Nuit'], ['reveil', 'Biberon du matin'], ['matin', 'Matinée'], ['midi', 'Déjeuner'],
  ['sieste', 'Sieste'], ['aprem', 'Après-midi'], ['gouter', 'Goûter'], ['soir', 'Dîner / biberon du soir'], ['soiree', 'Soirée'],
];
const SLOT_ORDER = { nuit: '02:00', reveil: '07:00', matin: '09:30', midi: '12:00', sieste: '14:00', aprem: '15:00', gouter: '16:00', soir: '19:00', soiree: '21:00' };
const FORCES = [['leger', 'Léger'], ['moyen', 'Moyen'], ['gros', 'Gros'], ['jet', 'En jet']];
const TOUX_KINDS = [['seche', 'Sèche'], ['grasse', 'Grasse'], ['rauque', 'Rauque (aboiement)']];
const ASPECTS = [['normal', 'Normal'], ['vert', 'Vert'], ['sang', 'Sang']];
const TRIGGERS = [['toux', 'Toux'], ['rire', 'Rire'], ['pleurs', 'Pleurs'], ['travers', 'Avalé de travers'], ['objet', 'Objet à la bouche'],
  ['sommeil', 'Sommeil'], ['couche', 'Couché'], ['voiture', 'Voiture'], ['effort', 'Effort / jeu']];
const TIMINGS = [['pendant', 'Pendant le repas'], ['juste', 'Juste après'], ['heure', '~1 h après'], ['tard', 'Plus tard']];
const EATEN = [['tout', 'Tout'], ['moitie', 'La moitié'], ['peu', 'Peu'], ['refuse', 'Refusé']];
const PLACES = [['maison', 'Maison'], ['creche', 'Crèche'], ['autre', 'Ailleurs']];
const ALLERGENS = [['lait', 'Lait'], ['oeuf', 'Œuf'], ['gluten', 'Gluten'], ['poisson', 'Poisson'], ['crustaces', 'Crustacés'], ['arachide', 'Arachide'],
  ['fruitscoque', 'Fruits à coque'], ['soja', 'Soja'], ['sesame', 'Sésame'], ['legumineuses', 'Légumineuses'], ['moutarde', 'Moutarde'], ['celeri', 'Céleri']];
const INTENSITY = [['leger', 'Léger'], ['moyen', 'Moyen'], ['fort', 'Fort']];
const CHILD_COLORS = ['#3e63dd', '#d6409f', '#12a594', '#f76b15', '#8e4ec6'];
const label = (list, k) => (list.find(x => x[0] === k) || [k, k])[1];

// ---------- Icônes (SVG, trait unique, style Lucide) ----------
const ICONS = {
  steth: '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 12 0V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 12 0v-4"/><circle cx="20" cy="10" r="2"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  bottle: '<path d="M8 2h8M9 2v2.8a4 4 0 0 1-.7 2.2l-.6.9A4 4 0 0 0 7 10.2V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.8a4 4 0 0 0-.7-2.3l-.6-.9A4 4 0 0 1 15 4.8V2"/><path d="M7 15a6.5 6.5 0 0 1 5 0 6.5 6.5 0 0 0 5 0"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  bands: '<path d="M3 6h18M3 12h12M3 18h8"/>',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
// Texte lisible (blanc ou encre) sur une couleur de symptôme
function onColor(hex) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const L = .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  return (1.05 / (L + .05)) >= 3 ? '#fff' : '#1c1c1e';
}

// ---------- Stockage (IndexedDB, une seule clé) ----------
const DB_NAME = 'suivi-sante', STORE = 'kv';
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function idbGet(key) {
  const db = await idb();
  return new Promise((res, rej) => { const t = db.transaction(STORE).objectStore(STORE).get(key); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); });
}
async function idbSet(key, val) {
  const db = await idb();
  return new Promise((res, rej) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(val, key); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
}
let S = { version: 1, children: [], entries: [], settings: { currentChild: null, lastBackup: null, histImported: {} } };
async function load() {
  const d = await idbGet('state');
  if (d) S = Object.assign(S, d);
  S.settings = Object.assign({ currentChild: null, lastBackup: null, histImported: {} }, S.settings);
}
async function save() { await idbSet('state', S); }

// ---------- Utilitaires ----------
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const nowTime = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const fmtDay = s => parseD(s).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = s => parseD(s).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
const fmtLong = s => parseD(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add('hidden'), 2200); }
function ageText(birth, at = today()) {
  if (!birth) return '';
  const b = parseD(birth), a = parseD(at);
  let months = (a.getFullYear() - b.getFullYear()) * 12 + (a.getMonth() - b.getMonth());
  if (a.getDate() < b.getDate()) months--;
  if (months < 0) return '';
  if (months < 24) { const days = Math.round((a - new Date(b.getFullYear(), b.getMonth() + months, b.getDate())) / 864e5); return `${months} mois${days ? ` et ${days} j` : ''}`; }
  const y = Math.floor(months / 12), m = months % 12; return `${y} an${y > 1 ? 's' : ''}${m ? ` et ${m} mois` : ''}`;
}
const child = id => S.children.find(c => c.id === id);
const cur = () => child(S.settings.currentChild) || S.children[0];
const sortKey = e => `${e.date} ${e.time || SLOT_ORDER[e.slot] || '12:00'}`;
const entriesOf = cid => S.entries.filter(e => e.childId === cid);
const periodCovers = (p, day) => p.date <= day && (p.end || today()) >= day;
const evCount = e => Math.max(1, Number(e.count) || 1);
const isAlert = e => e.kind === 'event' && (e.aspect === 'vert' || e.aspect === 'sang');

function whenText(e) {
  const parts = [];
  if (e.time) parts.push(e.time);
  else if (e.slot) parts.push(label(SLOTS, e.slot));
  return parts.join(' · ');
}
function mealText(m) {
  if (!m) return '';
  let s = m.kind === 'biberon' ? `Biberon${m.milk ? ' ' + m.milk : ''}${m.ml ? ' ' + m.ml + ' ml' : ''}` : `${m.name || 'Repas'}${m.brand ? ' (' + m.brand + ')' : ''}`;
  if (m.place && m.place !== 'maison') s += ` · ${label(PLACES, m.place).toLowerCase()}`;
  if (m.eaten) s += ` · mangé : ${label(EATEN, m.eaten).toLowerCase()}`;
  if (m.allergens && m.allergens.length) s += ` · allergènes : ${m.allergens.map(a => label(ALLERGENS, a)).join(', ')}`;
  return s;
}
function entryTitle(e) {
  if (e.kind === 'event') return `${EVENT_TYPES[e.type]?.label || e.type}${evCount(e) > 1 ? ' ×' + evCount(e) : ''}`;
  if (e.kind === 'period') return `${PERIOD_TYPES[e.type]?.label || e.type}`;
  return `${MEDICAL_TYPES[e.type]?.label || e.type}${e.title ? ' : ' + e.title : ''}`;
}
function entryDetails(e) {
  const d = [];
  if (e.kind === 'event') {
    const w = whenText(e); if (w) d.push(w);
    if (e.force) d.push(label(FORCES, e.force));
    if (e.tkind) d.push(label(TOUX_KINDS, e.tkind));
    if (e.glaires) d.push('glaires');
    if (e.breath) d.push('gêne respiratoire');
    if (e.temp) d.push(`${e.temp} °C`);
    if (e.timing) d.push(label(TIMINGS, e.timing).toLowerCase());
    if (e.triggers?.length) d.push('après : ' + e.triggers.map(t => label(TRIGGERS, t).toLowerCase()).join(', '));
    if (e.meal) d.push(mealText(e.meal));
  } else if (e.kind === 'period') {
    d.push(`du ${fmtShort(e.date)} ${e.end ? 'au ' + fmtShort(e.end) : '(en cours)'}`);
    if (e.intensity) d.push(label(INTENSITY, e.intensity));
  } else {
    const w = whenText(e); if (w) d.push(w);
    if (e.pro) d.push(e.pro);
    if (e.height) d.push(`${e.height} cm`);
    if (e.weight) d.push(`${String(e.weight).replace('.', ',')} kg`);
  }
  return d.join(' · ');
}
function entryColor(e) {
  if (e.kind === 'event') return EVENT_TYPES[e.type]?.color || '#999';
  if (e.kind === 'period') return PERIOD_TYPES[e.type]?.color || '#999';
  return '#c2c2cc';
}
function entryHTML(e, { showDate = false } = {}) {
  return `<div class="entry" data-id="${e.id}">
    ${e.kind === 'medical' ? `<div class="chip icon">${icon(MEDICAL_TYPES[e.type]?.icon)}</div>` : `<div class="chip dotw" style="--c:${entryColor(e)}"></div>`}
    <div class="body">
      <div class="t">${esc(entryTitle(e))}${isAlert(e) ? `<span class="alertTag">${e.aspect === 'sang' ? 'SANG' : 'VERT'}</span>` : ''}</div>
      <div class="d">${showDate ? esc(fmtShort(e.date)) + ' · ' : ''}${esc(entryDetails(e))}</div>
      ${e.note ? `<div class="n">${esc(e.note)}</div>` : ''}
      ${e.photo ? `<img src="${e.photo}" alt="Photo jointe">` : ''}
    </div></div>`;
}

// ---------- Navigation ----------
let tab = 'calendar', calMonth = today().slice(0, 7);
function setTab(t) {
  if (t === 'add') return openQuickAdd();
  tab = t;
  $$('#tabbar button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  render();
}
$$('#tabbar button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));

function renderChildSwitch() {
  const el = $('#childSwitch');
  if (!S.children.length) { el.innerHTML = '<b>Suivi Santé</b>'; return; }
  el.innerHTML = S.children.map(c => {
    const on = c.id === cur().id;
    return `<button class="childPill ${on ? 'active' : ''}" data-id="${c.id}" aria-pressed="${on}" style="${on ? `background:${c.color}` : ''}"><i style="background:${c.color}"></i>${esc(c.name)}</button>`;
  }).join('');
  $$('.childPill', el).forEach(b => b.onclick = async () => { S.settings.currentChild = b.dataset.id; await save(); render(); });
}

function render() {
  renderChildSwitch();
  const v = $('#view');
  if (!S.children.length) return renderWelcome(v);
  ({ calendar: renderCalendar, timeline: renderTimeline, summary: renderSummary, settings: renderSettings })[tab](v);
  window.scrollTo(0, 0);
}

function renderWelcome(v) {
  v.innerHTML = `<div class="card"><h2>Bienvenue</h2>
    <p>Cette app garde l'historique de santé de vos enfants pour l'expliquer facilement au médecin. Tout reste sur ce téléphone.</p>
    ${installHint()}
    <p>Commencez par créer le profil de chaque enfant.</p>
    <button class="btn primary block" id="w-add">Créer un profil enfant</button></div>`;
  $('#w-add').onclick = () => openChildForm();
}
function installHint() {
  const standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (standalone) return '';
  return `<div class="banner info"><b>Important sur iPhone :</b> ouvrez cette page dans Safari, touchez le bouton Partager puis <b>« Sur l'écran d'accueil »</b>. Utilisez ensuite l'app depuis son icône : sinon iOS peut effacer les données d'un site peu visité.</div>`;
}
function backupHint() {
  if (!S.entries.length) return '';
  const last = S.settings.lastBackup;
  const days = last ? Math.floor((Date.now() - last) / 864e5) : null;
  if (days !== null && days < 7) return '';
  return `<div class="banner">${days === null ? 'Aucune sauvegarde faite pour l\'instant.' : `Dernière sauvegarde il y a ${days} jours.`} <a href="#" id="bk-now">Sauvegarder maintenant</a></div>`;
}
function bindBackupHint() { const a = $('#bk-now'); if (a) a.onclick = ev => { ev.preventDefault(); exportBackup(); }; }

// ---------- Calendrier ----------
function monthStats(cid, ym) {
  const es = entriesOf(cid).filter(e => e.kind === 'event' && e.date.startsWith(ym));
  const vomis = es.filter(e => e.type === 'vomi').reduce((a, e) => a + evCount(e), 0);
  const days = new Set(es.map(e => e.date)).size;
  const total = es.reduce((a, e) => a + evCount(e), 0);
  return { vomis, days, total };
}
function renderCalendar(v) {
  const c = cur();
  const [y, m] = calMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const es = entriesOf(c.id);
  const periods = es.filter(e => e.kind === 'period');
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const ds = ymd(d);
    if (i >= 35 && d.getMonth() !== m - 1) break;
    const dayEv = es.filter(e => e.date === ds);
    const counts = {};
    dayEv.filter(e => e.kind === 'event').forEach(e => counts[e.type] = (counts[e.type] || 0) + evCount(e));
    const dots = Object.keys(EVENT_TYPES).filter(t => counts[t]).map(t =>
      `<span class="dot" style="background:${EVENT_TYPES[t].color};color:${onColor(EVENT_TYPES[t].color)}" title="${EVENT_TYPES[t].label}">${counts[t] > 1 ? counts[t] : ''}</span>`).join('');
    const med = [...new Set(dayEv.filter(e => e.kind === 'medical').map(e => MEDICAL_TYPES[e.type]?.icon || 'steth'))].slice(0, 2).map(icon).join('');
    const bands = periods.filter(p => periodCovers(p, ds)).slice(0, 3).map(p => `<div class="band" style="background:${PERIOD_TYPES[p.type]?.color}"></div>`).join('');
    cells.push(`<div class="calCell ${d.getMonth() !== m - 1 ? 'other' : ''} ${ds === today() ? 'today' : ''} ${dayEv.some(isAlert) ? 'alert' : ''}" data-day="${ds}" role="button" aria-label="${fmtDay(ds)}">
      <span class="dn">${d.getDate()}</span>${med ? `<span class="med">${med}</span>` : ''}<div class="dots">${dots}</div><div class="bands">${bands}</div></div>`);
  }
  const st = monthStats(c.id, calMonth);
  const prevYm = ymd(new Date(y, m - 2, 1)).slice(0, 7);
  const pst = monthStats(c.id, prevYm);
  const delta = (a, b) => { if (!b && !a) return '<small class="delta"></small>'; const d = a - b; if (!d) return '<small class="delta">comme le mois préc.</small>'; return `<small class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${Math.abs(d)} vs mois préc.</small>`; };
  const usedEv = new Set(es.filter(e => e.kind === 'event').map(e => e.type));
  const usedP = new Set(periods.map(p => p.type));
  v.innerHTML = `${installHint()}${backupHint()}
    <div class="calHead"><h2>${first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2><button id="cal-prev" aria-label="Mois précédent">${icon('left')}</button><button id="cal-next" aria-label="Mois suivant">${icon('right')}</button></div>
    <div class="calGrid">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<div class="calDow">${x}</div>`).join('')}${cells.join('')}</div>
    <div class="legend">${Object.entries(EVENT_TYPES).filter(([k]) => usedEv.has(k)).map(([, t]) => `<span><i style="background:${t.color}"></i>${t.label}</span>`).join('')}
      ${Object.entries(PERIOD_TYPES).filter(([k]) => usedP.has(k)).map(([, t]) => `<span><i class="bar" style="background:${t.color}"></i>${t.label}</span>`).join('')}
      ${es.some(e => e.kind === 'medical') ? `<span>${icon('steth')}Médical</span>` : ''}</div>
    <div class="listHead">Bilan du mois</div>
    <div class="card statList">
      <div class="statRow"><span>Vomis</span><b>${st.vomis}</b>${delta(st.vomis, pst.vomis)}</div>
      <div class="statRow"><span>Jours avec symptômes</span><b>${st.days}</b>${delta(st.days, pst.days)}</div>
      <div class="statRow"><span>Événements</span><b>${st.total}</b>${delta(st.total, pst.total)}</div>
    </div>`;
  bindBackupHint();
  $('#cal-prev').onclick = () => { calMonth = ymd(new Date(y, m - 2, 1)).slice(0, 7); render(); };
  $('#cal-next').onclick = () => { calMonth = ymd(new Date(y, m, 1)).slice(0, 7); render(); };
  $$('.calCell').forEach(el => el.onclick = () => openDay(el.dataset.day));
}

// ---------- Détail du jour ----------
function openDay(day) {
  const c = cur();
  const es = entriesOf(c.id);
  const dayEntries = es.filter(e => e.date === day && e.kind !== 'period').sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const periods = es.filter(e => e.kind === 'period' && periodCovers(e, day));
  const others = S.children.filter(o => o.id !== c.id).map(o => ({ o, n: entriesOf(o.id).filter(e => e.date === day && e.kind !== 'period').length })).filter(x => x.n);
  openSheet(fmtDay(day), `
    ${periods.length ? `<div class="flabel">Périodes en cours</div><div class="card" style="padding:10px 12px">${periods.map(p => `<span class="periodTag" data-id="${p.id}" style="background:${PERIOD_TYPES[p.type]?.color}">${esc(PERIOD_TYPES[p.type]?.label)} · ${esc(entryDetails(p))}</span>`).join('')}</div>` : ''}
    <div class="card">${dayEntries.length ? dayEntries.map(e => entryHTML(e)).join('') : '<p class="muted">Rien de noté ce jour. Un jour sans saisie compte comme un jour sans souci.</p>'}</div>
    ${others.map(x => `<div class="banner info">Aussi ce jour : <a href="#" data-other="${x.o.id}">${esc(x.o.name)}, ${x.n} saisie${x.n > 1 ? 's' : ''}</a></div>`).join('')}
    <div class="flabel" style="margin-top:20px">Ajouter à cette date</div>
    ${quickGridHTML()}`, null, sh => {
    $$('.entry, .periodTag', sh).forEach(el => el.onclick = () => openEntryForm(S.entries.find(e => e.id === el.dataset.id)));
    $$('[data-other]', sh).forEach(a => a.onclick = async ev => { ev.preventDefault(); S.settings.currentChild = a.dataset.other; await save(); closeSheet(); render(); openDay(day); });
    bindQuickGrid(sh, day);
  });
}

// ---------- Saisie rapide ----------
function quickGridHTML() {
  return `<div class="quickGrid">
    ${['vomi', 'regurg', 'hautcoeur', 'toux', 'selles', 'gaz', 'fievre', 'autre'].map(t => `<button class="quickBtn" data-ev="${t}" style="--c:${EVENT_TYPES[t].color}"><span class="sw"></span><span class="lbl">${EVENT_TYPES[t].label.replace(/-/g, '\u2011')}</span></button>`).join('')}
    <button class="quickBtn neutral" data-kind="period"><span class="sw">${icon('bands')}</span><span class="lbl">Période<small>encombré, gastro, dents…</small></span></button>
    <button class="quickBtn neutral" data-kind="medical"><span class="sw">${icon('steth')}</span><span class="lbl">Médical<small>RDV, appel, traitement, lait…</small></span></button>
  </div>`;
}
function bindQuickGrid(sh, day) {
  $$('[data-ev]', sh).forEach(b => b.onclick = () => openEntryForm(null, { kind: 'event', type: b.dataset.ev, date: day }));
  $$('[data-kind]', sh).forEach(b => b.onclick = () => openEntryForm(null, { kind: b.dataset.kind, date: day }));
}
function openQuickAdd() {
  if (!S.children.length) return openChildForm();
  openSheet(`Nouvelle saisie · ${esc(cur().name)}`, quickGridHTML(), null, sh => bindQuickGrid(sh, null));
}

// ---------- Feuille (plein écran) ----------
function openSheet(title, body, onSave, after) {
  const sh = $('#sheet');
  sh.innerHTML = `<div class="sheetBar"><button class="btn text" id="sh-close">Fermer</button><h2>${esc(title)}</h2>${onSave ? '<button class="btn text strong" id="sh-save">Enregistrer</button>' : '<span></span>'}</div><div class="sheetBody">${body}</div>`;
  sh.classList.remove('hidden'); sh.scrollTop = 0; document.body.style.overflow = 'hidden';
  $('#sh-close').onclick = closeSheet;
  if (onSave) $('#sh-save').onclick = onSave;
  if (after) after(sh);
}
function closeSheet() { $('#sheet').classList.add('hidden'); $('#sheet').innerHTML = ''; document.body.style.overflow = ''; }

// Groupes de puces
function chipsHTML(name, list, val, { multi = false, alertKeys = [] } = {}) {
  const vals = multi ? (val || []) : [val];
  return `<div class="chips" data-chips="${name}" data-multi="${multi ? 1 : 0}">${list.map(([k, l]) =>
    `<button type="button" data-v="${k}" class="${vals.includes(k) ? 'on' : ''} ${alertKeys.includes(k) ? 'alert' : ''}">${esc(l)}</button>`).join('')}</div>`;
}
function bindChips(root) {
  $$('[data-chips]', root).forEach(g => {
    const multi = g.dataset.multi === '1';
    $$('button', g).forEach(b => b.onclick = () => {
      if (multi) b.classList.toggle('on');
      else { const was = b.classList.contains('on'); $$('button', g).forEach(x => x.classList.remove('on')); if (!was) b.classList.add('on'); }
      g.dispatchEvent(new Event('change'));
    });
  });
}
function chipVal(root, name) {
  const g = $(`[data-chips="${name}"]`, root); if (!g) return undefined;
  const on = $$('button.on', g).map(b => b.dataset.v);
  return g.dataset.multi === '1' ? on : (on[0] || null);
}
function datalist(id, values) { return `<datalist id="${id}">${[...new Set(values.filter(Boolean))].sort().map(v => `<option value="${esc(v)}">`).join('')}</datalist>`; }
const mealsAll = () => S.entries.filter(e => e.meal).map(e => e.meal);

// ---------- Formulaire de saisie ----------
function openEntryForm(entry, preset = {}) {
  const isNew = !entry;
  const e = entry ? JSON.parse(JSON.stringify(entry)) : { kind: preset.kind, type: preset.type || null, childId: cur().id, date: preset.date || today() };
  if (isNew && !preset.date && e.kind !== 'period') e.time = nowTime();
  if (isNew && preset.date && preset.date !== today()) e.time = null;
  const kindTitle = { event: 'Événement', period: 'Période', medical: 'Médical' }[e.kind];
  const childChips = S.children.length > 1 ? `<div class="field"><span class="flabel">Enfant</span>${chipsHTML('child', S.children.map(c => [c.id, c.name]), e.childId)}</div>` : '';
  const whenHTML = `<div class="field"><span class="flabel">Quand</span>
      <div class="two"><input type="date" id="f-date" value="${e.date}"><input type="time" id="f-time" value="${e.time || ''}"></div>
      <div class="hint">Sans heure précise, choisissez un moment :</div>
      ${chipsHTML('slot', SLOTS, e.slot)}</div>`;
  let body = childChips;
  if (e.kind === 'event') {
    const m = e.meal || {};
    body += `<div class="field"><span class="flabel">Type</span>${chipsHTML('type', Object.entries(EVENT_TYPES).map(([k, t]) => [k, t.label]), e.type)}</div>
      ${whenHTML}
      <div class="field"><span class="flabel">Force</span>${chipsHTML('force', FORCES, e.force)}</div>
      <div class="field tx-toux"><span class="flabel">Toux</span>${chipsHTML('tkind', TOUX_KINDS, e.tkind)}
        <div style="margin-top:6px">${chipsHTML('breath', [['1', 'Gêne respiratoire']], e.breath ? '1' : null)}</div></div>
      <div class="field"><span class="flabel">Glaires</span>${chipsHTML('glaires', [['1', 'Avec glaires']], e.glaires ? '1' : null)}</div>
      <div class="field tx-vomi"><span class="flabel">Aspect</span>${chipsHTML('aspect', ASPECTS, e.aspect, { alertKeys: ['vert', 'sang'] })}</div>
      <div class="field tx-fievre"><span class="flabel">Température (°C)</span><input type="number" step="0.1" id="f-temp" value="${e.temp || ''}" inputmode="decimal"></div>
      <div class="field"><span class="flabel">Déclencheur</span>${chipsHTML('triggers', TRIGGERS, e.triggers, { multi: true })}</div>
      <div class="field"><span class="flabel">Nombre de fois</span><input type="number" id="f-count" min="1" value="${e.count || 1}" inputmode="numeric"></div>
      <details class="more" ${e.meal || e.timing || isNew ? 'open' : ''}><summary>Repas concerné</summary>
        <div class="field"><span class="flabel">Moment par rapport au repas</span>${chipsHTML('timing', TIMINGS, e.timing)}</div>
        <div class="field"><span class="flabel">Repas</span>${chipsHTML('mkind', [['biberon', 'Biberon'], ['plat', 'Pot / plat']], m.kind)}</div>
        <div class="mk-biberon"><div class="two"><div class="field"><span class="flabel">Lait</span><input type="text" id="f-milk" list="dl-milk" value="${esc(m.milk || '')}" placeholder="ex. Nidal 3"></div>
          <div class="field"><span class="flabel">ml</span><input type="number" id="f-ml" value="${m.ml || ''}" inputmode="numeric"></div></div></div>
        <div class="mk-plat"><div class="field"><span class="flabel">Nom du pot ou plat</span><input type="text" id="f-mname" list="dl-mname" value="${esc(m.name || '')}" placeholder="ex. Ratatouille macaroni"></div>
          <div class="two"><div class="field"><span class="flabel">Marque</span><input type="text" id="f-brand" list="dl-brand" value="${esc(m.brand || '')}" placeholder="ex. Blédina"></div>
          <div class="field"><span class="flabel">Où</span>${chipsHTML('place', PLACES, m.place)}</div></div></div>
        <div class="field"><span class="flabel">Mangé</span>${chipsHTML('eaten', EATEN, m.eaten)}</div>
        <div class="field"><span class="flabel">Allergènes (facultatif)</span>${chipsHTML('allergens', ALLERGENS, m.allergens, { multi: true })}</div>
      </details>
      ${datalist('dl-milk', mealsAll().map(x => x.milk))}${datalist('dl-mname', mealsAll().map(x => x.name))}${datalist('dl-brand', mealsAll().map(x => x.brand))}`;
  } else if (e.kind === 'period') {
    body += `<div class="field"><span class="flabel">Type</span>${chipsHTML('type', Object.entries(PERIOD_TYPES).map(([k, t]) => [k, t.label]), e.type)}</div>
      <div class="two"><div class="field"><span class="flabel">Début</span><input type="date" id="f-date" value="${e.date}"></div>
      <div class="field"><span class="flabel">Fin (vide = en cours)</span><input type="date" id="f-end" value="${e.end || ''}"></div></div>
      <div class="field"><span class="flabel">Intensité</span>${chipsHTML('intensity', INTENSITY, e.intensity)}</div>`;
  } else {
    body += `<div class="field"><span class="flabel">Type</span>${chipsHTML('type', Object.entries(MEDICAL_TYPES).map(([k, t]) => [k, t.label]), e.type)}</div>
      ${whenHTML}
      <div class="field"><span class="flabel">Intitulé (traitement, lait…)</span><input type="text" id="f-title" value="${esc(e.title || '')}" placeholder="ex. Zithromax, Nidal 3"></div>
      <div class="field"><span class="flabel">Professionnel</span><input type="text" id="f-pro" list="dl-pro" value="${esc(e.pro || '')}" placeholder="ex. Pneumologue"></div>
      <div class="two"><div class="field"><span class="flabel">Taille (cm)</span><input type="number" step="0.1" id="f-height" value="${e.height || ''}" inputmode="decimal"></div>
      <div class="field"><span class="flabel">Poids (kg)</span><input type="number" step="0.01" id="f-weight" value="${e.weight || ''}" inputmode="decimal"></div></div>
      ${datalist('dl-pro', S.entries.map(x => x.pro))}`;
  }
  body += `<div class="field"><span class="flabel">${e.kind === 'medical' ? 'Compte-rendu / consignes' : 'Note'}</span><textarea id="f-note" placeholder="Ce qui s'est passé, contexte…">${esc(e.note || '')}</textarea></div>`;
  if (e.kind === 'event') body += `<div class="field"><span class="flabel">Photo</span><input type="file" id="f-photo" accept="image/*">${e.photo ? `<div class="photoPrev"><img src="${e.photo}" alt="Photo jointe"><button type="button" class="btn" id="f-delphoto">Retirer la photo</button></div>` : ''}</div>`;
  body += `<button class="btn primary block" id="f-save2">Enregistrer</button>`;
  if (!isNew) body += `<div class="gap"></div><button class="btn danger block" id="f-del">Supprimer</button>`;

  const doSave = async () => {
    const sh = $('#sheet');
    const out = { ...e };
    out.childId = chipVal(sh, 'child') || e.childId;
    out.type = chipVal(sh, 'type');
    if (!out.type) return toast('Choisissez un type');
    out.date = $('#f-date').value || today();
    if (e.kind !== 'period') { out.time = $('#f-time').value || null; out.slot = chipVal(sh, 'slot'); }
    out.note = $('#f-note').value.trim() || undefined;
    if (e.kind === 'event') {
      out.force = chipVal(sh, 'force'); out.tkind = out.type === 'toux' ? chipVal(sh, 'tkind') : null;
      out.breath = out.type === 'toux' && chipVal(sh, 'breath') === '1';
      out.glaires = chipVal(sh, 'glaires') === '1'; out.aspect = chipVal(sh, 'aspect');
      out.temp = out.type === 'fievre' ? parseFloat($('#f-temp').value) || null : null;
      out.triggers = chipVal(sh, 'triggers'); out.timing = chipVal(sh, 'timing');
      out.count = Math.max(1, parseInt($('#f-count').value) || 1);
      const mk = chipVal(sh, 'mkind');
      if (mk) {
        out.meal = { kind: mk, eaten: chipVal(sh, 'eaten'), allergens: chipVal(sh, 'allergens') };
        if (mk === 'biberon') { out.meal.milk = $('#f-milk').value.trim() || undefined; out.meal.ml = parseInt($('#f-ml').value) || undefined; }
        else { out.meal.name = $('#f-mname').value.trim() || undefined; out.meal.brand = $('#f-brand').value.trim() || undefined; out.meal.place = chipVal(sh, 'place'); }
      } else delete out.meal;
      const f = $('#f-photo').files[0];
      if (f) out.photo = await resizeImage(f);
      if (e._delPhoto) delete out.photo;
    } else if (e.kind === 'period') {
      out.end = $('#f-end').value || null; out.intensity = chipVal(sh, 'intensity');
      if (out.end && out.end < out.date) return toast('La fin est avant le début');
    } else {
      out.title = $('#f-title').value.trim() || undefined; out.pro = $('#f-pro').value.trim() || undefined;
      out.height = parseFloat($('#f-height').value) || undefined; out.weight = parseFloat($('#f-weight').value) || undefined;
    }
    delete out._delPhoto;
    if (isNew) { out.id = uid(); out.created = Date.now(); S.entries.push(out); }
    else Object.assign(S.entries.find(x => x.id === e.id), out);
    S.settings.currentChild = out.childId;
    await save(); closeSheet(); toast('Enregistré'); render();
  };
  openSheet(isNew ? { event: 'Nouvel événement', period: 'Nouvelle période', medical: 'Nouveau suivi médical' }[e.kind] : `Modifier · ${kindTitle}`, body, doSave, sh => {
    bindChips(sh);
    $('#f-save2').onclick = doSave;
    const del = $('#f-del');
    if (del) del.onclick = async () => { if (!confirm('Supprimer cette saisie ?')) return; S.entries = S.entries.filter(x => x.id !== e.id); await save(); closeSheet(); toast('Supprimé'); render(); };
    const dp = $('#f-delphoto'); if (dp) dp.onclick = () => { e._delPhoto = true; dp.parentElement.remove(); };
    // Afficher les champs selon le type
    const refresh = () => {
      const t = chipVal(sh, 'type');
      if (e.kind === 'event') {
        $$('.tx-toux', sh).forEach(x => x.classList.toggle('hidden', t !== 'toux'));
        $$('.tx-vomi', sh).forEach(x => x.classList.toggle('hidden', !['vomi', 'regurg', 'selles'].includes(t)));
        $$('.tx-fievre', sh).forEach(x => x.classList.toggle('hidden', t !== 'fievre'));
        const mk = chipVal(sh, 'mkind');
        $('.mk-biberon', sh).classList.toggle('hidden', mk !== 'biberon');
        $('.mk-plat', sh).classList.toggle('hidden', mk !== 'plat');
      }
    };
    $$('[data-chips]', sh).forEach(g => g.addEventListener('change', refresh));
    // Choisir un moment de la journée efface l'heure précise, et inversement
    const slotG = $('[data-chips="slot"]', sh), timeI = $('#f-time');
    if (slotG && timeI) {
      slotG.addEventListener('change', () => { if (chipVal(sh, 'slot')) timeI.value = ''; });
      timeI.addEventListener('input', () => { if (timeI.value) $$('button', slotG).forEach(b => b.classList.remove('on')); });
    }
    // Remplir la marque d'un pot déjà connu
    const mn = $('#f-mname');
    if (mn) mn.addEventListener('change', () => {
      const known = mealsAll().filter(x => x.name === mn.value).pop();
      if (known && !$('#f-brand').value && known.brand) $('#f-brand').value = known.brand;
      if (known?.allergens?.length) $$('[data-chips="allergens"] button', sh).forEach(b => b.classList.toggle('on', known.allergens.includes(b.dataset.v)));
    });
    refresh();
  });
}
function resizeImage(file, max = 1000) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = rej; img.src = url;
  });
}

// ---------- Frise ----------
let tlFilter = 'all';
function renderTimeline(v) {
  const c = cur();
  let es = entriesOf(c.id);
  if (tlFilter !== 'all') es = es.filter(e => tlFilter === 'medical' ? e.kind === 'medical' : tlFilter === 'period' ? e.kind === 'period' : e.type === tlFilter);
  es.sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
  const byDay = {};
  es.forEach(e => (byDay[e.date] = byDay[e.date] || []).push(e));
  const filters = [['all', 'Tout'], ['vomi', 'Vomi'], ['regurg', 'Régurg.'], ['hautcoeur', 'Haut-le-cœur'], ['toux', 'Toux'], ['period', 'Périodes'], ['medical', 'Médical']];
  v.innerHTML = `<h2>Frise · ${esc(c.name)}</h2>
    <div class="field">${chipsHTML('tl', filters, tlFilter)}</div>
    ${Object.keys(byDay).length ? Object.entries(byDay).map(([d, list]) => {
      const ps = entriesOf(c.id).filter(p => p.kind === 'period' && periodCovers(p, d));
      return `<div class="dayHead">${esc(fmtDay(d))} ${ps.map(p => `<span class="periodTag" style="background:${PERIOD_TYPES[p.type]?.color}">${esc(PERIOD_TYPES[p.type]?.label)}</span>`).join('')}</div>
        <div class="card">${list.map(e => entryHTML(e)).join('')}</div>`;
    }).join('') : '<p class="muted">Aucune saisie.</p>'}`;
  bindChips(v);
  $('[data-chips="tl"]', v).addEventListener('change', () => { tlFilter = chipVal(v, 'tl') || 'all'; render(); });
  $$('.entry', v).forEach(el => el.onclick = () => openEntryForm(S.entries.find(e => e.id === el.dataset.id)));
}

// ---------- Résumé médecin ----------
let sumFrom = null, sumTo = null;
function renderSummary(v) {
  const c = cur();
  sumTo = sumTo || today(); sumFrom = sumFrom || addDays(sumTo, -13);
  const all = entriesOf(c.id);
  const inRange = e => e.date >= sumFrom && e.date <= sumTo;
  const evs = all.filter(e => e.kind === 'event' && inRange(e)).sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const meds = all.filter(e => e.kind === 'medical' && inRange(e)).sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const periods = all.filter(e => e.kind === 'period' && e.date <= sumTo && (e.end || today()) >= sumFrom).sort((a, b) => a.date.localeCompare(b.date));
  const days = []; for (let d = sumFrom; d <= sumTo; d = addDays(d, 1)) days.push(d);
  const nDays = days.length;
  const types = Object.keys(EVENT_TYPES).filter(t => evs.some(e => e.type === t));
  const countsByType = Object.fromEntries(types.map(t => [t, evs.filter(e => e.type === t).reduce((a, e) => a + evCount(e), 0)]));
  const daysWith = new Set(evs.map(e => e.date)).size;
  // Comparaison avec la période précédente de même durée
  const pFrom = addDays(sumFrom, -nDays), pTo = addDays(sumFrom, -1);
  const prevV = all.filter(e => e.kind === 'event' && e.type === 'vomi' && e.date >= pFrom && e.date <= pTo).reduce((a, e) => a + evCount(e), 0);
  // Dernière mesure
  const lastMes = all.filter(e => e.kind === 'medical' && (e.height || e.weight)).sort((a, b) => b.date.localeCompare(a.date))[0];
  const ongoingTrt = (() => {
    const t = {}; all.filter(e => e.kind === 'medical' && (e.type === 'trt_debut' || e.type === 'trt_fin') && e.date <= sumTo && e.title)
      .sort((a, b) => a.date.localeCompare(b.date)).forEach(e => { if (e.type === 'trt_debut') t[e.title] = e.date; else delete t[e.title]; });
    return Object.entries(t);
  })();
  const lastMilk = all.filter(e => e.kind === 'medical' && e.type === 'lait' && e.date <= sumTo).sort((a, b) => b.date.localeCompare(a.date))[0];

  // Graphique : barres empilées par jour, bandes de périodes en dessous
  const W = 700, H = 170, padL = 24, padB = 34, cw = (W - padL - 4) / nDays;
  const perDay = days.map(d => types.map(t => evs.filter(e => e.date === d && e.type === t).reduce((a, e) => a + evCount(e), 0)));
  const maxV = Math.max(3, ...perDay.map(r => r.reduce((a, b) => a + b, 0)));
  const ch = H - padB - 8, unit = ch / maxV;
  const lanes = [...new Set(periods.map(p => p.type))];
  let svg = `<svg class="sumChart" viewBox="0 0 ${W} ${H + lanes.length * 11}" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,sans-serif">`;
  for (let g = 0; g <= maxV; g += Math.ceil(maxV / 4)) { const yy = 8 + ch - g * unit; svg += `<line x1="${padL}" x2="${W}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-opacity=".12"/><text x="${padL - 4}" y="${yy + 4}" font-size="10" text-anchor="end" fill="currentColor" fill-opacity=".55">${g}</text>`; }
  perDay.forEach((r, i) => {
    let yy = 8 + ch; const x = padL + i * cw + cw * 0.15;
    r.forEach((n, j) => { if (!n) return; const h = n * unit; yy -= h; svg += `<rect x="${x}" y="${yy}" width="${cw * 0.7}" height="${h}" fill="${EVENT_TYPES[types[j]].color}" rx="2"/>`; });
    const step = nDays > 21 ? 7 : nDays > 10 ? 2 : 1;
    if (i % step === 0) svg += `<text x="${x + cw * 0.35}" y="${H - padB + 20}" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity=".65">${fmtShort(days[i])}</text>`;
  });
  periods.forEach(p => {
    const k = lanes.indexOf(p.type);
    const s = Math.max(0, days.indexOf(p.date < sumFrom ? sumFrom : p.date));
    const endD = (p.end || today()) > sumTo ? sumTo : (p.end || today());
    const eIdx = days.indexOf(endD);
    const yy = H - 6 + k * 11;
    svg += `<rect x="${padL + s * cw}" y="${yy}" width="${(eIdx - s + 1) * cw}" height="8" rx="4" fill="${PERIOD_TYPES[p.type]?.color}"/><text x="${padL + s * cw + 3}" y="${yy + 6.5}" font-size="7" fill="#fff">${esc(PERIOD_TYPES[p.type]?.label)}</text>`;
  });
  svg += '</svg>';

  // Pistes (comptages, à partir de 3 occurrences)
  const hints = [];
  const symptomEvs = evs.filter(e => ['vomi', 'regurg', 'hautcoeur'].includes(e.type));
  const nS = symptomEvs.reduce((a, e) => a + evCount(e), 0);
  if (nS >= 3) {
    const inP = {}; symptomEvs.forEach(e => all.filter(p => p.kind === 'period' && periodCovers(p, e.date)).forEach(p => inP[p.type] = (inP[p.type] || 0) + evCount(e)));
    Object.entries(inP).filter(([, n]) => n >= 3).forEach(([t, n]) => hints.push(`${n} vomis / régurgitations / haut-le-cœur sur ${nS} pendant une période « ${PERIOD_TYPES[t]?.label.toLowerCase()} ».`));
    const trig = {}; symptomEvs.forEach(e => (e.triggers || []).forEach(t => trig[t] = (trig[t] || 0) + 1));
    Object.entries(trig).filter(([, n]) => n >= 3).forEach(([t, n]) => hints.push(`Déclencheur « ${label(TRIGGERS, t).toLowerCase()} » noté ${n} fois.`));
    const gl = symptomEvs.filter(e => e.glaires).length; if (gl >= 3) hints.push(`Glaires présentes dans ${gl} saisies sur ${symptomEvs.length}.`);
    const meals = {}; symptomEvs.filter(e => e.meal).forEach(e => { const k = e.meal.kind === 'biberon' ? 'Biberon' + (e.meal.milk ? ' ' + e.meal.milk : '') : (e.meal.name || '') + (e.meal.brand ? ' (' + e.meal.brand + ')' : ''); meals[k] = (meals[k] || 0) + 1; });
    Object.entries(meals).filter(([, n]) => n >= 3).forEach(([k, n]) => hints.push(`« ${k} » apparaît dans ${n} épisodes.`));
    const tim = {}; symptomEvs.forEach(e => e.timing && (tim[e.timing] = (tim[e.timing] || 0) + 1));
    Object.entries(tim).filter(([, n]) => n >= 3).forEach(([k, n]) => hints.push(`${n} épisodes « ${label(TIMINGS, k).toLowerCase()} ».`));
  }

  v.innerHTML = `<div class="noprint">
      <h2>Résumé pour le médecin</h2>
      <div class="two"><div class="field"><span class="flabel">Du</span><input type="date" id="s-from" value="${sumFrom}"></div>
      <div class="field"><span class="flabel">Au</span><input type="date" id="s-to" value="${sumTo}"></div></div>
      <div class="chips" style="margin-bottom:12px">${[[7, '7 jours'], [14, '2 semaines'], [30, '1 mois'], [90, '3 mois']].map(([n, l]) => `<button data-n="${n}">${l}</button>`).join('')}</div>
      <button class="btn primary block" id="s-print">Imprimer / enregistrer en PDF</button>
      <p class="muted">Sur iPhone : dans la fenêtre d'impression, touchez Partager pour enregistrer le PDF ou l'envoyer.</p>
    </div>
    <div class="sumDoc">
      <h1>${esc(c.name)}${c.birth ? ` · ${esc(ageText(c.birth, sumTo))}` : ''}</h1>
      <div class="muted">Période du ${fmtLong(sumFrom)} au ${fmtLong(sumTo)} (${nDays} jours)${c.birth ? ` · né(e) le ${fmtLong(c.birth)}` : ''}</div>
      <table style="margin-top:10px"><tbody>
        ${lastMes ? `<tr><th>Mesure</th><td>${lastMes.height ? lastMes.height + ' cm' : ''} ${lastMes.weight ? String(lastMes.weight).replace('.', ',') + ' kg' : ''} (le ${fmtShort(lastMes.date)})</td></tr>` : ''}
        ${c.allergies ? `<tr><th>Allergies</th><td>${esc(c.allergies)}</td></tr>` : ''}
        ${c.treatments || ongoingTrt.length ? `<tr><th>Traitements</th><td>${esc([c.treatments, ...ongoingTrt.map(([t, d]) => `${t} depuis le ${fmtShort(d)}`)].filter(Boolean).join(' ; '))}</td></tr>` : ''}
        ${lastMilk ? `<tr><th>Lait</th><td>${esc(lastMilk.title || '')} depuis le ${fmtShort(lastMilk.date)}</td></tr>` : ''}
      </tbody></table>
      <h3>En chiffres</h3>
      <p>${evs.length ? `${types.map(t => `<b>${countsByType[t]}</b> ${EVENT_TYPES[t].label.toLowerCase()}`).join(', ')} · <b>${daysWith}</b> jours avec symptômes sur ${nDays}.` : 'Aucun symptôme noté sur la période.'}
        ${countsByType.vomi !== undefined || prevV ? ` Vomis sur les ${nDays} jours précédents : ${prevV}.` : ''}</p>
      ${evs.length ? svg + `<div class="legend">${types.map(t => `<span><i style="background:${EVENT_TYPES[t].color}"></i>${EVENT_TYPES[t].label}</span>`).join('')}</div>` : ''}
      ${hints.length ? `<h3>Pistes observées (à discuter)</h3><ul>${hints.map(h => `<li>${esc(h)}</li>`).join('')}</ul><p class="muted">Comptages bruts : les repas sans incident ne sont pas notés.</p>` : ''}
      ${periods.length ? `<h3>Périodes</h3><table><tbody>${periods.map(p => `<tr><td style="white-space:nowrap">${esc(entryDetails(p))}</td><td><b>${esc(PERIOD_TYPES[p.type]?.label)}</b>${p.note ? ' · ' + esc(p.note) : ''}</td></tr>`).join('')}</tbody></table>` : ''}
      ${meds.length ? `<h3>Suivi médical</h3><table><tbody>${meds.map(e => `<tr><td style="white-space:nowrap">${fmtShort(e.date)}</td><td><b>${esc(entryTitle(e))}</b>${e.pro ? ' · ' + esc(e.pro) : ''}${e.note ? '<br>' + esc(e.note).replace(/\n/g, '<br>') : ''}</td></tr>`).join('')}</tbody></table>` : ''}
      ${evs.length ? `<h3>Chronologie</h3><table><thead><tr><th>Date</th><th>Symptôme</th><th>Détails</th></tr></thead><tbody>${evs.map(e => {
        const det = entryDetails(e).replace(whenText(e), '').replace(/^ · /, '');
        return `<tr><td style="white-space:nowrap">${fmtShort(e.date)}<br><span class="muted">${esc(whenText(e))}</span></td><td><span style="color:${EVENT_TYPES[e.type]?.color};font-weight:700">${esc(entryTitle(e))}</span>${isAlert(e) ? `<span class="alertTag">${e.aspect.toUpperCase()}</span>` : ''}</td><td>${esc(det)}${e.note ? `<br><i>${esc(e.note)}</i>` : ''}</td></tr>`;
      }).join('')}</tbody></table>` : ''}
      <p class="muted" style="margin-top:14px">Notes tenues par le parent. Document généré le ${fmtLong(today())}.</p>
    </div>`;
  $('#s-from').onchange = ev => { sumFrom = ev.target.value; render(); };
  $('#s-to').onchange = ev => { sumTo = ev.target.value; render(); };
  $$('[data-n]', v).forEach(b => b.onclick = () => { sumTo = today(); sumFrom = addDays(sumTo, -(Number(b.dataset.n) - 1)); render(); });
  $('#s-print').onclick = () => window.print();
}

// ---------- Réglages, profils, sauvegarde ----------
function renderSettings(v) {
  const last = S.settings.lastBackup ? new Date(S.settings.lastBackup).toLocaleDateString('fr-FR') : 'jamais';
  v.innerHTML = `<h2>Enfants</h2>
    <div class="card">${S.children.map(c => `<div class="entry" data-child="${c.id}"><div class="chip dotw" style="--c:${c.color}"></div><div class="body"><div class="t">${esc(c.name)}</div><div class="d">${[c.birth ? esc(ageText(c.birth)) : '', `${entriesOf(c.id).length} saisies`].filter(Boolean).join(' · ')}</div></div></div>`).join('')}
      <button class="btn block" id="st-addchild" style="margin:8px 0 14px">Ajouter un enfant</button></div>
    <h2>Sauvegarde</h2>
    <div class="card"><p class="muted">Les données sont uniquement sur ce téléphone. Dernière sauvegarde : <b>${last}</b>. Rangez le fichier dans iCloud Drive (Fichiers) ou envoyez-le vous par mail.</p>
      <button class="btn primary block" id="st-export">Sauvegarder (exporter un fichier)</button>
      <div class="gap"></div>
      <label class="btn block">Restaurer depuis un fichier<input type="file" id="st-import" accept="application/json,.json" class="hidden"></label></div>
    <h2>Importer des notes</h2>
    <div class="card"><p class="muted">Ajoute les saisies d'un fichier de notes (par exemple vos notes papier converties) au profil choisi. Les dates de fin de période marquées « à préciser » sont estimées.</p>
      <div class="field">${chipsHTML('histChild', S.children.map(c => [c.id, c.name]), S.children.length === 1 ? S.children[0].id : null)}</div>
      <label class="btn block">Choisir le fichier de notes<input type="file" id="st-hist" accept="application/json,.json" class="hidden"></label></div>
    <h2>À propos</h2>
    <div class="card"><p class="muted">Suivi Santé · version ${APP_VERSION} · aucune donnée envoyée sur Internet.</p>${installHint()}</div>`;
  bindChips(v);
  $$('[data-child]', v).forEach(el => el.onclick = () => openChildForm(child(el.dataset.child)));
  $('#st-addchild').onclick = () => openChildForm();
  $('#st-export').onclick = exportBackup;
  $('#st-import').onchange = importBackup;
  $('#st-hist').onchange = async ev => {
    const f = ev.target.files[0]; if (!f) return;
    const cid = chipVal(v, 'histChild'); if (!cid) { ev.target.value = ''; return toast('Choisissez d\'abord l\'enfant'); }
    try {
      const d = JSON.parse(await f.text());
      if (d.app !== 'suivi-sante-notes' || !Array.isArray(d.entries)) throw new Error('fichier non reconnu');
      const key = f.name + ':' + d.entries.length;
      if (S.settings.histImported[cid + '|' + key] && !confirm('Ce fichier a déjà été importé pour cet enfant. L\'importer à nouveau créerait des doublons. Continuer ?')) return;
      if (!confirm(`Ajouter ${d.entries.length} saisies au profil de ${child(cid).name} ?`)) return;
      d.entries.forEach(h => S.entries.push({ ...h, id: uid(), childId: cid, src: 'notes', created: Date.now() }));
      S.settings.histImported[cid + '|' + key] = Date.now(); S.settings.currentChild = cid;
      await save(); toast('Notes importées'); calMonth = today().slice(0, 7); setTab('calendar');
    } catch (err) { toast('Import impossible : ' + err.message); }
  };
}
function openChildForm(c) {
  const isNew = !c;
  c = c ? { ...c } : { color: CHILD_COLORS[S.children.length % CHILD_COLORS.length] };
  const body = `<div class="field"><span class="flabel">Prénom</span><input type="text" id="c-name" value="${esc(c.name || '')}"></div>
    <div class="field"><span class="flabel">Date de naissance</span><input type="date" id="c-birth" value="${c.birth || ''}"></div>
    <div class="field"><span class="flabel">Couleur</span>${chipsHTML('color', CHILD_COLORS.map(x => [x, '']), c.color).replace('class="chips"', 'class="chips swatches"')}</div>
    <div class="field"><span class="flabel">Allergies ou intolérances connues</span><input type="text" id="c-all" value="${esc(c.allergies || '')}"></div>
    <div class="field"><span class="flabel">Traitements de fond</span><input type="text" id="c-trt" value="${esc(c.treatments || '')}"></div>
    <div class="field"><span class="flabel">Médecins et coordonnées</span><textarea id="c-docs" placeholder="Pédiatre : …&#10;Pneumologue : …">${esc(c.doctors || '')}</textarea></div>
    ${isNew ? '' : `<h3>Taille et poids</h3><div class="card" style="padding:12px 16px">${entriesOf(c.id).filter(e => e.height || e.weight).sort((a, b) => b.date.localeCompare(a.date)).map(e => `<div>${fmtShort(e.date)} · ${e.height ? e.height + ' cm' : ''} ${e.weight ? String(e.weight).replace('.', ',') + ' kg' : ''}</div>`).join('') || '<span class="muted">Ajoutez une saisie Médical › Taille / poids.</span>'}</div>
      <button class="btn danger block" id="c-del">Supprimer ce profil et ses saisies</button>`}`;
  openSheet(isNew ? 'Nouvel enfant' : c.name, body, async () => {
    const sh = $('#sheet');
    const name = $('#c-name').value.trim(); if (!name) return toast('Indiquez un prénom');
    Object.assign(c, { name, birth: $('#c-birth').value || null, color: chipVal(sh, 'color') || c.color, allergies: $('#c-all').value.trim(), treatments: $('#c-trt').value.trim(), doctors: $('#c-docs').value.trim() });
    if (isNew) { c.id = uid(); S.children.push(c); S.settings.currentChild = c.id; }
    else Object.assign(child(c.id), c);
    await save(); closeSheet(); render();
  }, sh => {
    bindChips(sh);
    $$('[data-chips="color"] button', sh).forEach(b => { b.style.setProperty('--c', b.dataset.v); b.setAttribute('aria-label', 'Couleur'); });
    const d = $('#c-del'); if (d) d.onclick = async () => {
      if (!confirm(`Supprimer ${c.name} et ses ${entriesOf(c.id).length} saisies ? Pensez à sauvegarder avant.`)) return;
      S.children = S.children.filter(x => x.id !== c.id); S.entries = S.entries.filter(e => e.childId !== c.id);
      await save(); closeSheet(); render();
    };
  });
}
async function exportBackup() {
  const data = JSON.stringify({ app: 'suivi-sante', exported: new Date().toISOString(), ...S });
  const name = `suivi-sante-${today()}.json`;
  const file = new File([data], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: name });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    S.settings.lastBackup = Date.now(); await save(); toast('Sauvegarde exportée'); render();
  } catch (err) { if (err.name !== 'AbortError') toast('Export impossible : ' + err.message); }
}
async function importBackup(ev) {
  const f = ev.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (d.app !== 'suivi-sante' || !Array.isArray(d.entries)) throw new Error('fichier non reconnu');
    if (!confirm(`Remplacer les données actuelles par cette sauvegarde (${d.children.length} enfant(s), ${d.entries.length} saisies) ?`)) return;
    S = { version: d.version || 1, children: d.children, entries: d.entries, settings: Object.assign({ histImported: {} }, d.settings) };
    await save(); toast('Sauvegarde restaurée'); setTab('calendar');
  } catch (err) { toast('Restauration impossible : ' + err.message); }
}

// ---------- Démarrage ----------
(async function init() {
  await load();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  render();
})();
