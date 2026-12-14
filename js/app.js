// Mon Dream Team — écrans
(function () {
const C = window.MDT_CONFIG, St = window.Store;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const fdate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); };
const fshort = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }); };
const hm = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const mins = (a, b) => (+b.slice(0, 2) * 60 + +b.slice(3)) - (+a.slice(0, 2) * 60 + +a.slice(3));
const dur = m => Math.floor(m / 60) + ' h ' + pad(m % 60);
const eur = n => (Math.round(n * 100) / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' €';
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2400); };

const I = {
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/></svg>',
  fuel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h12M14 9h2a2 2 0 012 2v5a1.5 1.5 0 003 0V8l-3-3M6 8h6"/></svg>',
  tool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  euro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6a7 7 0 100 12M4 10h10M4 14h10"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 010 7M22 20c0-3-2-5-5-5.7"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>'
};
const MODS = {
  tdb: ['Tableau de bord', 'chart'], recap: ['Récap jour et mois', 'cal'], pointage: ['Pointage', 'clock'], planning: ['Mon planning', 'cal'],
  saisie: ['Planning', 'cal'], cr: ['Compte rendu tournée', 'box'], vehicule: ['Plein cuve et signalement', 'fuel'],
  atelier: ['Atelier', 'tool'], pleins: ['Pleins cuve', 'fuel'], parc: ['Parc véhicules', 'truck'],
  ca: ["Chiffre d'affaires", 'euro'], avis: ['Notes et avis clients', 'star'], tarifs: ['Tarifs', 'doc'], salaries: ['Salariés', 'users'], bulletins: ['Bulletins', 'doc']
};
const ROLES = {
  chauffeur: ['pointage', 'planning', 'cr', 'vehicule', 'bulletins'],
  preparateur: ['pointage', 'planning', 'bulletins'],
  atelier: ['atelier', 'bulletins'],
  gerant_salaries: ['tdb', 'recap', 'pointage', 'saisie', 'ca', 'avis', 'cr', 'tarifs', 'salaries', 'bulletins', 'atelier', 'pleins', 'parc'],
  gerant_parc: ['tdb', 'atelier', 'pleins', 'parc', 'recap', 'pointage', 'saisie', 'ca', 'avis', 'cr', 'tarifs', 'salaries', 'bulletins']
};
const RN = { chauffeur: 'Chauffeur', preparateur: 'Préparateur', atelier: 'Atelier', gerant: 'Gérant' };

const S = { me: null, view: 'home', pin: '', loginUser: null, param: {} };
const isG = () => S.me && S.me.role === 'gerant';
const mods = () => isG() ? ROLES['gerant_' + (S.me.focus || 'salaries')] : ROLES[S.me.role];

// ---------- calculs ----------
const tk = (site, tour) => 'F|' + site + '|' + tour;
const prixClient = (t, site, tour) => num(t[site === 'Montpellier' ? 'C|Montpellier|' + tour : 'C|NAGA']);
const coutST = (t, st) => num(t['S|' + st]);
async function caJour(date) {
  const t = await St.tarifs(), out = { forfaits: [], cr: [], ca: 0, cout: 0 };
  if (await St.planValide(date)) {
    const seen = new Set();
    for (const r of await St.planning(date)) {
      if (!C.forfaitSites.includes(r.site) || /^Livreur/.test(r.tour)) continue;
      const k = r.site + '|' + r.tour; if (seen.has(k)) continue; seen.add(k);
      const v = num(t[tk(r.site, r.tour)]); out.forfaits.push({ site: r.site, tour: r.tour, v }); out.ca += v;
    }
  }
  for (const c of (await St.all('comptesRendus')).filter(c => c.date === date)) {
    const v = c.livres * prixClient(t, c.site, c.tour), k = c.st && c.st !== 'Dream Team' ? c.livres * coutST(t, c.st) : 0;
    out.cr.push({ ...c, v, k }); out.ca += v; out.cout += k;
  }
  out.marge = out.ca - out.cout; return out;
}

// ---------- en-tête ----------
function top(title, sub, back) {
  const h = $('top');
  if (!back) { h.className = 'top home'; h.innerHTML = `<img src="img/logo.png" alt="Dream Team Transport et Services"><span style="flex:1"></span>` + (S.me ? `<button class="tb" data-act="logout">Quitter</button>` : ''); return; }
  h.className = 'top';
  h.innerHTML = `<button class="tb" data-go="${back === true ? 'home' : back}" aria-label="Retour">←</button><h2>${esc(title)}<small>${esc(sub || '')}</small></h2><button class="tb" data-act="logout">Quitter</button>`;
}

// ---------- écrans ----------
const V = {};

V.login = async () => {
  top();
  return `<img class="logo-big" src="img/logo.png" alt=""><h2 style="text-align:center;font-size:24px">Mon Dream Team</h2>
  <form id="f-login"><span class="lbl">Identifiant</span><input class="in" id="uid" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="ton prénom">
  <p id="err" style="color:var(--warn);font-size:14px;min-height:20px;margin:6px 0 0"></p><button class="btn" type="submit">Continuer</button></form>
  ${C.modeTest && (await St.users()).some(u => u.login === 'chauffeur1') ? `<div class="card" style="margin-top:18px"><b>Comptes de test</b><p class="muted" style="margin:6px 0 0">nizar (gérant salariés) · issam (gérant parc) · mecanicien · chauffeur1 à chauffeur16 · preparateur1 à preparateur10. N'importe quel code à 6 chiffres.</p></div>` : ''}`;
};

V.activer = async () => {
  top();
  return `<h2 style="text-align:center;font-size:22px;margin-top:8px">Bonjour ${esc(S.loginUser.nom)}</h2><p class="muted" style="text-align:center;margin:4px 0 0">Première connexion : active ton compte</p>
  <form id="f-act" class="card" style="margin-top:16px"><span class="lbl">Code d'activation (donné par le gérant)</span><input class="in" id="acode" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required>
  <span class="lbl">Choisis ton code personnel (6 chiffres)</span><input class="in" id="apin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" required>
  <span class="lbl">Retape ton code personnel</span><input class="in" id="apin2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" required>
  <p id="err" style="color:var(--warn);font-size:14px;min-height:20px;margin:6px 0 0"></p><button class="btn" type="submit">Activer mon compte</button></form>
  <button class="btn ghost" data-act="cancelpin">Retour</button><p class="muted" style="text-align:center">Garde ton code pour toi : il remplace un mot de passe.</p>`;
};

V.pin = async () => {
  if (!C.modeTest && !S.loginUser.active) return V.activer();
  top();
  return `<h2 style="text-align:center;font-size:22px;margin-top:8px">Bonjour ${esc(S.loginUser.nom.split(' ')[0])}</h2><p class="muted" style="text-align:center;margin:4px 0 0">${S.pinErr ? '<b style="color:var(--warn)">' + esc(S.pinErr) + '</b>' : 'Tape ton code à 6 chiffres'}</p>
  <div style="display:flex;gap:10px;justify-content:center;margin:20px 0">${[0, 1, 2, 3, 4, 5].map(i => `<i style="width:14px;height:14px;border-radius:50%;border:2px solid var(--blue);${i < S.pin.length ? 'background:var(--blue)' : ''}"></i>`).join('')}</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, '⌫'].map(d => d === 'x' ? `<button class="btn ghost" style="margin:0;font-size:14px" data-act="cancelpin">Retour</button>` : `<button style="min-height:58px;border-radius:16px;border:0;background:var(--bg);color:var(--ink);font:700 22px Archivo,sans-serif;cursor:pointer" data-act="pd" data-d="${d}">${d}</button>`).join('')}</div>`;
};

V.home = async () => {
  top();
  const sig = (await St.all('signalements')).filter(s => s.statut !== 'Réparé').length, B = {};
  B.planning = await planNonVus(S.me.id);
  if (S.me.role === 'atelier' || isG()) B.atelier = sig;
  if (isG()) { const d = addDays(today(), 1); if (await St.planValide(d)) { const P = await St.planning(d), pl = new Set(P.flatMap(r => r.chauffeurs)), ch = (await St.users()).filter(u => u.role === 'chauffeur' || pl.has(u.id)), vus = await St.vus(d); B.saisie = ch.filter(u => { const v = vus[u.id]; return !v || v.sig !== sigOf(P.find(x => x.chauffeurs.includes(u.id)), u.id); }).length; } }
  const tot = Object.values(B).reduce((a, b) => a + b, 0);
  try { if (navigator.setAppBadge) tot ? navigator.setAppBadge(tot) : navigator.clearAppBadge(); } catch (e) {}
  return `<h2 style="font-size:26px;margin:2px 0">Bonjour ${esc(S.me.nom.split(' ')[0])}</h2><p class="muted" style="margin:0 0 16px">${RN[S.me.role]}</p>
  <div class="tiles">${mods().map(m => `<button class="tile" data-go="${m}">${B[m] ? `<span class="badge">${B[m]}</span>` : ''}${I[MODS[m][1]]}<b>${MODS[m][0]}</b></button>`).join('')}</div>`;
};

// --- Pointage salarié ---
const mapLink = p => p ? `<a href="https://www.google.com/maps?q=${p.lat},${p.lng}" target="_blank" rel="noopener" style="color:var(--blue)">voir sur la carte</a>` : '';
function position() { // position GPS au moment du pointage (null si refusée ou indisponible)
  return new Promise(res => { if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(p => res({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5), acc: Math.round(p.coords.accuracy) }), () => res(null), { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }); });
}
const phs = p => [...(p.photo ? [p.photo] : []), ...(Array.isArray(p.photos) ? p.photos : [])]; // photos d'un pointage (3 au plus)
V.pointage = async () => {
  if (isG()) return V.pointageEquipe();
  top('Pointage', fdate(today()), true);
  const p = (await St.all('pointages')).find(x => x.uid === S.me.id && x.date === today()) || {};
  const prep = S.me.role === 'preparateur';
  let h = `<div class="card" style="text-align:center"><span class="lbl">Heure actuelle</span><div class="big">${hm()}</div>
  <div class="row"><span>Arrivée</span><b>${p.arr || '-'}${p.arr ? `<br><small class="muted">${p.arrPos ? '📍 position enregistrée' : 'sans position'}</small>` : ''}</b></div><div class="row"><span>Départ</span><b>${p.dep || '-'}${p.dep ? `<br><small class="muted">${p.depPos ? '📍 position enregistrée' : 'sans position'}</small>` : ''}</b></div>
  ${p.ref ? `<div class="row"><span>${esc(p.ref)}</span><b>${p.nb} produits</b></div>` : ''}${p.charnieres ? `<div class="row"><span>Charnières effectuées</span><b>${p.charnieres}</b></div>` : ''}</div>`;
  if (!p.arr) h += `<button class="btn" data-act="arr">Je pointe mon arrivée</button><p class="muted" style="text-align:center">Ta position est enregistrée au moment du pointage.</p>`;
  else if (!p.dep) h += `<div class="card">${prep ? `<span class="lbl">Référence</span><select class="in" id="ref">${C.references.map(r => `<option>${r}</option>`).join('')}</select><span class="lbl">Nombre de produits faits</span><input class="in" id="nb" type="number" inputmode="numeric" min="0" value="0">` : ''}
    <span class="lbl">Nombre de charnières effectuées (si besoin)</span><input class="in" id="nch" type="number" inputmode="numeric" min="0" placeholder="0"></div>
    <button class="btn alt" data-act="dep" data-id="${p.id}">Je pointe mon départ</button>`;
  else h += `<div class="card" style="text-align:center"><span class="pill p-ok">Journée terminée · ${dur(mins(p.arr, p.dep))}</span></div>`;
  if (p.arr) h += `<div class="card"><span class="lbl">Photo (en cas de besoin)</span>${phs(p).map((x, i) => `<img class="photo" src="${x}" alt="Photo ${i + 1} du pointage">`).join('')}${phs(p).length < 3 ? `<input class="in" type="file" accept="image/*" capture="environment" id="pphoto" data-pid="${p.id}">${phs(p).length ? `<small class="muted">Encore ${3 - phs(p).length} photo(s) possible(s)</small>` : ''}` : '<small class="muted">3 photos maximum par pointage</small>'}</div>`;
  return h;
};

// --- Pointage équipe (gérant) ---
V.pointageEquipe = async () => {
  const date = S.param.pdate || today();
  if (S.param.puser) return V.pointageDetail();
  top("Pointage de l'équipe", fdate(date), true);
  const us = (await St.users()).filter(u => u.role !== 'gerant'), P = (await St.all('pointages')).filter(p => p.date === date);
  const pres = P.filter(p => p.arr).length, fin = P.filter(p => p.dep).length, prod = P.reduce((a, p) => a + (+p.nb || 0), 0);
  return `<input class="in" type="date" id="pdate" value="${date}" max="${today()}">
  <div class="kpis" style="margin-top:12px"><div class="kpi"><b>${pres} / ${us.length}</b><span>arrivés</span></div><div class="kpi"><b>${fin}</b><span>partis</span></div>
  <div class="kpi"><b style="color:var(--warn)">${us.length - pres}</b><span>pas pointé</span></div><div class="kpi"><b>${prod}</b><span>produits faits</span></div></div>
  <div class="card">${us.map(u => { const p = P.find(x => x.uid === u.id) || {}; return `<button class="row" data-act="puser" data-id="${u.id}"><span><b>${esc(u.nom)}</b><br><small class="muted">${RN[u.role]}${p.ref ? ' · ' + esc(p.ref) + ' : ' + p.nb + ' produits' : ''}${p.charnieres ? ' · ' + p.charnieres + ' charnière(s)' : ''}${p.photo ? ' · 📷' : ''}${p.arrPos ? ' · 📍' : ''}</small></span>
   <span style="text-align:right;white-space:nowrap">${!p.arr ? '<span class="pill p-r">Pas pointé</span>' : p.arr + ' → ' + (p.dep || '<span class="pill p-w">en poste</span>') + (p.dep ? `<br><small class="muted">${dur(mins(p.arr, p.dep))}</small>` : '')}</span></button>`; }).join('')}</div>
  <button class="btn ghost" data-act="export">Exporter le mois (tableur)</button>`;
};
V.pointageDetail = async () => {
  const u = (await St.users()).find(x => x.id === S.param.puser), P = (await St.all('pointages')).filter(p => p.uid === u.id);
  top(u.nom, RN[u.role] + ' · 14 derniers jours', 'pointage');
  const days = Array.from({ length: 14 }, (_, i) => addDays(S.param.pdate || today(), -i));
  let tot = 0, nbj = 0;
  const rows = days.map(d => { const p = P.find(x => x.date === d) || {}; if (p.arr) nbj++; if (p.arr && p.dep) tot += mins(p.arr, p.dep);
    return `<div class="row"><span><b>${fshort(d)}</b>${p.ref ? `<br><small class="muted">${esc(p.ref)} : ${p.nb} produits</small>` : ''}${p.charnieres ? `<br><small class="muted">${p.charnieres} charnière(s)</small>` : ''}${p.arrPos ? `<br><small class="muted">Arrivée : ${mapLink(p.arrPos)}</small>` : ''}${p.depPos ? `<br><small class="muted">Départ : ${mapLink(p.depPos)}</small>` : ''}${phs(p).map(x => `<br><img class="photo" style="max-width:160px" src="${x}" alt="Photo">`).join('')}${p.corrections ? `<br><small class="muted">Corrigé par le gérant (${p.corrections.length} fois)</small>` : ''}</span><span style="text-align:right;white-space:nowrap">${!p.arr ? '<span class="muted">-</span>' : p.arr + ' → ' + (p.dep || 'en poste') + (p.dep ? `<br><small class="muted">${dur(mins(p.arr, p.dep))}</small>` : '')}</span></div>`; }).join('');
  return `<div class="kpis"><div class="kpi"><b>${dur(tot)}</b><span>travaillées</span></div><div class="kpi"><b>${nbj}</b><span>jours pointés</span></div></div><div class="card">${rows}</div>
  <button class="btn ghost" data-act="pback">← Toute l'équipe</button>`;
};

// --- Mon planning (chauffeur) ---
// Signature de la tournée d'un chauffeur : si le gérant la modifie, le « vu » est à refaire.
const sigOf = (r, uid) => r ? JSON.stringify([r.site, r.tour, r.heure, r.quai, r.num, r.chauffeurs, (r.charniere || []).includes(uid), r.heureCharniere]) : 'repos';
async function planNonVus(uid) { // nombre de jours (aujourd'hui, demain) avec un planning validé pas encore vu
  let n = 0;
  for (const d of [today(), addDays(today(), 1)]) {
    if (!(await St.planValide(d))) continue;
    const r = (await St.planning(d)).find(x => x.chauffeurs.includes(uid)), v = (await St.vus(d))[uid];
    if (!r && S.me.role !== 'chauffeur') continue; // préparateur ou gérant non placé : rien à confirmer
    if (!v || v.sig !== sigOf(r, uid)) n++;
  }
  return n;
}
V.planning = async () => {
  top('Mon planning', 'Aujourd\'hui et demain', true);
  const us = await St.users(), veh = (await St.all('parc')).find(v => v.chauffeur === S.me.id); let h = '';
  for (const d of [today(), addDays(today(), 1)]) {
    const ok = await St.planValide(d), r = ok && (await St.planning(d)).find(x => x.chauffeurs.includes(S.me.id));
    h += `<h3 class="sec">${d === today() ? "Aujourd'hui" : 'Demain'} · ${fdate(d)}</h3>`;
    if (!ok) { h += `<div class="card muted">Le planning n'est pas encore validé.</div>`; continue; }
    const v = (await St.vus(d))[S.me.id], sig = sigOf(r, S.me.id), vu = v && v.sig === sig, modif = v && !vu;
    const btn = vu ? `<p style="margin:10px 0 0"><span class="pill p-ok">✓ Vu à ${esc(v.h)}</span></p>` : `${modif ? '<p style="margin:10px 0 0"><span class="pill p-r">Planning modifié</span></p>' : ''}<button class="btn sm" data-act="vu" data-d="${d}" data-sig="${esc(sig)}">J'ai vu mon planning</button>`;
    if (!r) { h += `<div class="card"><span class="pill p-ok">Repos</span>${btn}</div>`; continue; }
    const b = r.chauffeurs.filter(x => x !== S.me.id).map(x => us.find(u => u.id === x)).filter(Boolean), ch = (r.charniere || []).includes(S.me.id);
    h += `<div class="card"><span class="pill p-b">${esc(r.site)}</span><h3 style="font-size:28px;margin:10px 0 4px">${esc(r.heure)}</h3>
    <div class="row"><span>Tournée</span><b>${esc(r.tour)}</b></div>${r.num ? `<div class="row"><span>N° de tournée</span><b>${esc(r.num)}</b></div>` : ''}${r.quai ? `<div class="row"><span>Quai</span><b>${esc(r.quai)}</b></div>` : ''}
    ${ch ? `<div class="row"><span>Charnière avant la tournée</span><b><span class="pill p-w">Oui${r.heureCharniere ? ' à ' + esc(r.heureCharniere) : ''}</span></b></div>` : ''}${veh ? `<div class="row"><span>Véhicule</span><b>${esc(veh.nom)}</b></div>` : ''}<div class="row"><span>Équipe</span><b>${b.length ? 'En binôme avec ' + b.map(x => esc(x.nom)).join(', ') : 'Seul'}</b></div>${btn}</div>`;
  }
  return h + `<p class="muted">Tu vois uniquement ton planning.</p>`;
};

// --- Saisie planning (gérant) : site → tournée → chauffeurs ---
const HOURS = (() => { const a = []; for (let h = 3; h <= 12; h++) { a.push(pad(h) + ':00'); a.push(pad(h) + ':30'); } return a; })();
V.saisie = async () => {
  const date = S.param.sdate || addDays(today(), 1), site = S.param.ssite || Object.keys(C.sites)[0];
  top('Planning', fdate(date), true);
  const all = (await St.users()).filter(u => u.role !== 'atelier'), ch = all.filter(u => u.role === 'chauffeur'), ok = await St.planValide(date);
  if (!S.param.draft || S.param.draftDate !== date) { S.param.draftDate = date; S.param.draft = JSON.parse(JSON.stringify(await St.planning(date))); }
  const D = S.param.draft, nom = id => (all.find(u => u.id === id) || {}).nom || '?';
  const where = id => D.find(r => r.chauffeurs.includes(id));
  const placed = new Set(D.flatMap(r => r.chauffeurs));
  let h = `<input class="in" type="date" id="sdate" value="${date}">
  <p class="muted">${ok ? '<span class="pill p-ok">Validé et envoyé</span> Tu peux encore le modifier.' : 'Pas encore validé : les chauffeurs ne le voient pas.'}</p>
  <div class="seg" style="flex-wrap:wrap">${Object.keys(C.sites).map(s => { const n = D.filter(r => r.site === s).length; return `<button class="${s === site ? 'on' : ''}" data-act="ssite" data-s="${s}">${s}${n ? ' (' + n + ')' : ''}</button>`; }).join('')}</div>`;
  const ed = S.param.edit;
  h += C.sites[site].map(t => {
    const r = D.find(x => x.site === site && x.tour === t);
    if (ed === t) {
      const chk = (r, i) => `<label style="display:flex;gap:10px;align-items:center;margin-top:8px;min-height:40px;cursor:pointer"><input type="checkbox" id="cc${i}" style="width:22px;height:22px"${r && r.chauffeurs[i] && (r.charniere || []).includes(r.chauffeurs[i]) ? ' checked' : ''}> Fait la charnière avant la tournée (${C.heureCharniere})</label>`;
      const o = (u, sel) => { const w = where(u.id), busy = w && !(w.site === site && w.tour === t); return `<option value="${u.id}"${u.id === sel ? ' selected' : ''}>${esc(u.nom)}${busy ? ' (déjà sur ' + esc(w.site + ' ' + w.tour) + ')' : ''}</option>`; };
      const opt = (sel, i) => `<select class="in" id="ch${i}" aria-label="${i ? 'Binôme' : 'Chauffeur'}"><option value="">${i ? 'Pas de binôme' : 'Choisir un salarié'}</option>${[['chauffeur', 'Chauffeurs'], ['preparateur', 'Préparateurs'], ['gerant', 'Gérants']].map(([ro, lb]) => `<optgroup label="${lb}">${all.filter(u => u.role === ro).map(u => o(u, sel)).join('')}</optgroup>`).join('')}</select>`;
      return `<div class="card" style="border:2px solid var(--blue)"><b style="font-size:18px">${esc(t)}</b><span class="lbl">Heure</span><select class="in" id="eh">${HOURS.map(x => `<option${x === (r ? r.heure : '06:00') ? ' selected' : ''}>${x}</option>`).join('')}</select>
      ${C.quaiSites.includes(site) ? `<div class="g2"><span><span class="lbl">N° de quai</span><input class="in" id="equai" inputmode="numeric" value="${esc(r && r.quai || '')}" placeholder="ex. 12"></span><span><span class="lbl">N° de tournée</span><input class="in" id="enum" inputmode="numeric" value="${esc(r && r.num || '')}" placeholder="ex. 4521"></span></div>` : ''}
      <span class="lbl">Tournée faite par</span><select class="in" id="est">${C.sousTraitants.map(x => `<option value="${x}"${x === ((r && r.st) || 'Dream Team') ? ' selected' : ''}>${x === 'Dream Team' ? 'Dream Team (nos salariés)' : 'Sous-traitant : ' + x}</option>`).join('')}</select>
      <p class="muted" style="margin:4px 0 0">Pour un sous-traitant, laisse le chauffeur vide.</p>
      <span class="lbl">Chauffeur</span>${opt(r && r.chauffeurs[0], 0)}${chk(r, 0)}<span class="lbl">Binôme</span>${opt(r && r.chauffeurs[1], 1)}${chk(r, 1)}
      <div class="g2"><button class="btn sm" data-act="esave" data-t="${esc(t)}">Enregistrer</button>${r ? `<button class="btn ghost sm" data-act="edel" data-t="${esc(t)}">Retirer</button>` : `<button class="btn ghost sm" data-act="ecancel">Annuler</button>`}</div></div>`;
    }
    return `<button class="card row" style="width:100%;border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px" data-act="edit" data-t="${esc(t)}"><span><b>${esc(t)}</b><br><small class="muted">${r ? (r.st && r.st !== 'Dream Team' ? '<b>Sous-traitant ' + esc(r.st) + '</b>' + (r.chauffeurs.length ? ' · ' : '') : '') + r.chauffeurs.map(x => esc(nom(x)) + ((r.charniere || []).includes(x) ? ' (charnière)' : '')).join(' + ') + (r.quai ? ' · Quai ' + esc(r.quai) : '') + (r.num ? ' · N° ' + esc(r.num) : '') : 'Non attribuée'}</small></span>${r ? `<span class="pill p-b">${r.heure}</span>` : '<span class="pill p-w">À attribuer</span>'}</button>`;
  }).join('');
  const libres = ch.filter(u => !placed.has(u.id)), vus = await St.vus(date);
  const suivis = all.filter(u => u.role === 'chauffeur' || placed.has(u.id));
  const vuTxt = ok ? suivis.map(u => { const r = D.find(x => x.chauffeurs.includes(u.id)), v = vus[u.id]; return { u, st: !v ? 'non' : v.sig === sigOf(r, u.id) ? 'vu' : 'modif', h: v && v.h }; }) : [];
  h += `<div class="card"><b>${placed.size} salarié(s) placé(s)</b><p class="muted" style="margin:4px 0 0">${libres.length ? 'En repos ou sans tournée : ' + libres.map(u => esc(u.nom)).join(', ') : 'Tous les chauffeurs ont une tournée.'}</p></div>
  ${ok ? `<div class="card"><b>Lecture du planning : ${vuTxt.filter(x => x.st === 'vu').length} / ${suivis.length} salariés</b>${vuTxt.map(x => `<div class="row"><span>${esc(x.u.nom)}</span>${x.st === 'vu' ? `<span class="pill p-ok">✓ Vu à ${esc(x.h)}</span>` : x.st === 'modif' ? '<span class="pill p-w">Modifié, pas revu</span>' : '<span class="pill p-r">Pas encore vu</span>'}</div>`).join('')}</div>` : ''}
  <button class="btn" data-act="valid">Valider et envoyer aux chauffeurs</button>`;
  return h;
};


// --- Compte rendu tournée ---
const crForm = (prev, head) => `<form id="f-cr">${head}
  <div class="card"><div class="cnt"><div><input name="livres" type="number" inputmode="numeric" min="0" value="${prev ? prev.livres : 0}" aria-label="Livrés"><span>Livrés</span></div><div><input name="absents" type="number" inputmode="numeric" min="0" value="${prev ? prev.absents : 0}" aria-label="Absents"><span>Absents</span></div><div><input name="refuses" type="number" inputmode="numeric" min="0" value="${prev ? prev.refuses : 0}" aria-label="Refusés"><span>Refusés</span></div></div>
  <span class="lbl">Somme encaissée (€)</span><input class="in" name="encaisse" type="number" inputmode="decimal" min="0" step="0.01" value="${prev ? prev.encaisse : 0}"></div>
  <button class="btn" type="submit">${prev ? 'Enregistrer la correction' : 'Envoyer le compte rendu'}</button></form>`;
V.cr = async () => {
  top('Compte rendu tournée', 'Fin de journée', true);
  const all = await St.all('comptesRendus'), us = await St.users();
  if (!isG()) {
    // Chauffeur : la tournée vient du planning validé, il valide seulement le contenu.
    const r = (await St.planValide(today())) && (await St.planning(today())).find(x => x.chauffeurs.includes(S.me.id));
    if (!r || !C.compteRenduSites.includes(r.site) || !/^Livreur/.test(r.tour))
      return `<div class="card" style="text-align:center"><h3>Pas de compte rendu à faire</h3><p class="muted">${r ? 'Ta tournée du jour (' + esc(r.site + ' ' + r.tour) + ') est au forfait : pas de compte rendu.' : "Tu n'as pas de tournée NAGA ou Montpellier aujourd'hui dans le planning validé."}</p></div>`;
    const prev = all.find(c => c.date === today() && c.site === r.site && c.tour === r.tour && c.uid === S.me.id);
    // compte rendu déjà envoyé par le binôme : on le dit, sans montrer ses chiffres
    if (!prev && !C.modeTest && (await St.crDejaEnvoye(today(), r.site, r.tour)) === 'binome')
      return `<div class="card" style="text-align:center"><span class="pill p-b">${esc(r.site)}</span><h3 style="font-size:26px;margin:10px 0 4px">${esc(r.tour)}</h3><span class="pill p-ok">Compte rendu déjà envoyé par ton binôme</span><p class="muted" style="margin-top:8px">Un seul compte rendu par tournée. En cas d'erreur, préviens le gérant.</p></div>`;
    S.param.crTarget = { site: r.site, tour: r.tour, id: prev && prev.id };
    const by = prev && us.find(u => u.id === prev.uid);
    if (prev && !S.param.crEdit) return `<div class="card"><span class="pill p-b">${esc(r.site)}</span><h3 style="font-size:26px;margin:10px 0 4px">${esc(r.tour)}</h3><span class="pill p-ok">Compte rendu envoyé${by && by.id !== S.me.id ? ' par ' + esc(by.nom) : ''}</span>
      <div class="row" style="margin-top:8px"><span>Livrés</span><b>${prev.livres}</b></div><div class="row"><span>Absents</span><b>${prev.absents}</b></div><div class="row"><span>Refusés</span><b>${prev.refuses}</b></div><div class="row"><span>Encaissé</span><b>${eur(prev.encaisse)}</b></div></div>
      <button class="btn ghost" data-act="credit">Corriger</button>`;
    return crForm(prev, `<div class="card"><span class="pill p-b">${esc(r.site)}</span><h3 style="font-size:26px;margin:10px 0 0">${esc(r.tour)}</h3><p class="muted" style="margin:4px 0 0">${fdate(today())}</p></div>`);
  }
  // Gérant : choisit le site, la tournée et le sous-traitant (tournées sous-traitées).
  S.param.crTarget = null;
  const site = S.param.crsite || 'NAGA', tours = C.sites[site].filter(t => /^Livreur/.test(t)), L = all.filter(c => c.date === today()).reverse();
  return `<div class="seg">${C.compteRenduSites.map(s => `<button class="${s === site ? 'on' : ''}" data-act="crsite" data-s="${s}">${s}</button>`).join('')}</div>` +
  crForm(null, `<div class="card"><span class="lbl">Sous-traitant</span><select class="in" name="st">${C.sousTraitants.map(x => `<option>${x}</option>`).join('')}</select>
  <span class="lbl">Tournée</span><select class="in" name="tour">${tours.map(x => `<option>${x}</option>`).join('')}</select><input type="hidden" name="site" value="${site}"></div>`) +
  (L.length ? `<h3 class="sec">Comptes rendus d'aujourd'hui</h3><div class="card">${L.map(c => { const u = us.find(x => x.id === c.uid); return `<div class="row"><span><b>${esc(c.site)} ${esc(c.tour)}</b><br><small class="muted">${esc(c.st)} · ${esc(u ? u.nom : '?')}</small></span><span style="text-align:right">${c.livres} livrés<br><small class="muted">${c.absents} abs. · ${c.refuses} ref. · ${eur(c.encaisse)}</small></span></div>`; }).join('')}</div>` : '');
};

// --- Plein + signalement (chauffeur) ---
const vopts = async () => { const P = await St.all('parc'), mine = S.me && P.find(v => v.chauffeur === S.me.id); return (mine ? `<option>${esc(mine.nom)}</option>` : '') + P.filter(v => v !== mine).map(v => `<option>${esc(v.nom)}</option>`).join(''); };
V.vehicule = async () => {
  top('Véhicule', 'Plein cuve et signalement', true);
  const seg = S.param.vseg || 'plein', vo = await vopts();
  return `<div class="seg"><button class="${seg === 'plein' ? 'on' : ''}" data-act="vseg" data-s="plein">Plein cuve</button><button class="${seg === 'sig' ? 'on' : ''}" data-act="vseg" data-s="sig">Signaler un problème</button></div>` +
  (seg === 'plein' ? `<form id="f-plein"><div class="card"><span class="lbl">Véhicule</span><select class="in" name="vehicule">${vo}</select>
   <span class="lbl">Litres</span><input class="in" name="litres" type="number" inputmode="decimal" min="1" step="0.1" required placeholder="ex. 85">
   <span class="lbl">Kilométrage</span><input class="in" name="km" type="number" inputmode="numeric" min="0" required placeholder="ex. 214350"></div><button class="btn" type="submit">Enregistrer le plein</button></form>`
  : `<form id="f-sig"><div class="card"><span class="lbl">Véhicule</span><select class="in" name="vehicule">${vo}</select>
   <span class="lbl">Type de problème</span><select class="in" name="type">${C.typesProblemes.map(x => `<option>${x}</option>`).join('')}</select>
   <span class="lbl">Description</span><textarea class="in" name="desc" required placeholder="Décris le problème"></textarea>
   <span class="lbl">Photo (facultatif)</span><input class="in" type="file" accept="image/*" capture="environment" id="photo"></div><button class="btn alt" type="submit">Envoyer à l'atelier</button></form>`);
};

// --- Atelier ---
V.atelier = async () => {
  const S2 = await St.all('signalements'), us = await St.users(), open = S2.filter(s => s.statut !== 'Réparé');
  top('Atelier', open.length + ' signalement(s) en cours', true);
  const nx = { 'À traiter': 'Pris en charge', 'Pris en charge': 'Réparé' };
  const seg = S.param.aseg || 'cours', L = (seg === 'cours' ? open : S2.filter(s => s.statut === 'Réparé')).slice().reverse();
  const IV = (await St.all('interventions')).slice(-15).reverse();
  return `<div class="seg"><button class="${seg === 'cours' ? 'on' : ''}" data-act="aseg" data-s="cours">En cours (${open.length})</button><button class="${seg === 'fait' ? 'on' : ''}" data-act="aseg" data-s="fait">Réparés</button></div>` +
  (L.length ? L.map(s => { const u = us.find(x => x.id === s.uid); return `<div class="card"><div class="row" style="padding-top:0"><b>${esc(s.vehicule)}</b><span class="pill ${s.statut === 'Réparé' ? 'p-ok' : s.statut === 'À traiter' ? 'p-r' : 'p-w'}">${s.statut}</span></div>
   <p style="margin:8px 0 4px"><b>${esc(s.type)}</b> : ${esc(s.desc)}</p><small class="muted">Par ${esc(u ? u.nom : '?')}, ${fshort(s.date)} à ${s.heure}</small>
   ${s.photo ? `<img class="photo" src="${s.photo}" alt="Photo du problème">` : ''}
   ${nx[s.statut] ? `<button class="btn ghost sm" data-act="st" data-id="${s.id}">Passer à « ${nx[s.statut]} »</button>` : ''}</div>`; }).join('') : `<div class="card muted">Aucun signalement.</div>`) +
  `<h3 class="sec">Nouvelle intervention</h3><form id="f-int" class="card"><span class="lbl">Véhicule</span><select class="in" name="vehicule">${await vopts()}</select>
   <span class="lbl">Travaux réalisés</span><textarea class="in" name="travaux" required placeholder="ex. Changement plaquettes AR"></textarea><button class="btn sm" type="submit">Enregistrer l'intervention</button></form>` +
  (IV.length ? `<h3 class="sec">Dernières interventions</h3><div class="card">${IV.map(x => `<div class="row"><span>${esc(x.vehicule)}<br><small class="muted">${esc(x.travaux)}</small></span><small style="white-space:nowrap">${fshort(x.date)}</small></div>`).join('')}</div>` : '');
};

// --- Pleins (gérant) ---
V.pleins = async () => {
  const m = S.param.pm || today().slice(0, 7); top('Pleins cuve', m, true);
  const P = (await St.all('pleins')).filter(p => p.date.startsWith(m)).reverse(), us = await St.users();
  const tot = P.reduce((a, p) => a + num(p.litres), 0), byV = {};
  P.forEach(p => byV[p.vehicule] = (byV[p.vehicule] || 0) + num(p.litres));
  return `<input class="in" type="month" id="pm" value="${m}"><div class="kpis" style="margin-top:12px"><div class="kpi"><b>${Math.round(tot)} L</b><span>sortis de la cuve</span></div><div class="kpi"><b>${P.length}</b><span>pleins</span></div></div>
  ${Object.keys(byV).length ? `<div class="card"><h3 style="font-size:16px">Par véhicule</h3>${Object.entries(byV).sort((a, b) => b[1] - a[1]).map(([v, l]) => `<div class="row"><span>${esc(v)}</span><b>${Math.round(l)} L</b></div>`).join('')}</div>` : ''}
  <div class="card">${P.length ? P.map(p => { const u = us.find(x => x.id === p.uid); return `<div class="row"><span><b>${esc(p.vehicule)}</b><br><small class="muted">${fshort(p.date)} ${p.heure} · ${esc(u ? u.nom : '?')} · ${p.km} km</small></span><b>${p.litres} L</b></div>`; }).join('') : '<span class="muted">Aucun plein ce mois-ci.</span>'}</div>`;
};

// --- Parc (gérant) ---
V.parc = async () => {
  top('Parc véhicules', 'Immatriculation et chauffeur attribué', true);
  const P = await St.all('parc'), ch = (await St.users()).filter(u => u.role === 'chauffeur' || u.role === 'gerant'), f = S.param.pf || 'tous';
  const L = f === 'libres' ? P.filter(v => !v.chauffeur) : f === 'attr' ? P.filter(v => v.chauffeur) : P;
  return `<p class="muted" style="margin-top:0">Remplace les noms par les immatriculations et choisis le chauffeur qui conduit chaque véhicule. Son véhicule sera proposé en premier quand il fait un plein ou un signalement.</p>
  <div class="seg"><button class="${f === 'tous' ? 'on' : ''}" data-act="pf" data-s="tous">Tous (${P.length})</button><button class="${f === 'attr' ? 'on' : ''}" data-act="pf" data-s="attr">Attribués (${P.filter(v => v.chauffeur).length})</button><button class="${f === 'libres' ? 'on' : ''}" data-act="pf" data-s="libres">Libres</button></div>` +
  L.map(v => `<div class="card"><div style="display:flex;gap:8px;align-items:center"><input class="in" data-veh="${v.id}" value="${esc(v.nom)}" aria-label="Nom ou immatriculation"><button class="tb" style="background:var(--bg);color:var(--warn)" data-act="delveh" data-id="${v.id}" aria-label="Supprimer">✕</button></div>
   <span class="lbl">Chauffeur attribué</span><select class="in" data-vch="${v.id}" aria-label="Chauffeur attribué"><option value="">Aucun</option>${ch.map(u => `<option value="${u.id}"${u.id === v.chauffeur ? ' selected' : ''}>${esc(u.nom)}</option>`).join('')}</select></div>`).join('') +
  `<button class="btn ghost" data-act="addveh">+ Ajouter un véhicule</button>`;
};

// --- Tarifs ---
V.tarifs = async () => {
  top('Tarifs', 'Prix HT, saisis une seule fois', true);
  const t = await St.tarifs();
  const line = (k, label, unit) => `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)"><span style="flex:1">${esc(label)}</span><input class="in" type="number" inputmode="decimal" min="0" step="0.01" data-tar="${esc(k)}" value="${t[k] ?? ''}" placeholder="0" style="width:100px;flex:none;text-align:right" aria-label="Prix ${esc(label)}"><span class="muted" style="width:62px;flex:none;font-size:13px">€ ${unit}</span></div>`;
  let h = `<p class="muted" style="margin-top:0">Les prix ne sont gardés que dans l'appli, jamais dans le code public.</p>`;
  for (const s of C.forfaitSites) h += `<div class="card"><h3 style="font-size:17px">${s}</h3>${C.sites[s].map(x => /^Livreur/.test(x) ? line('C|Montpellier|' + x, x, '/ client') : line(tk(s, x), x, '/ jour')).join('')}</div>`;
  h += `<div class="card"><h3 style="font-size:17px">NAGA</h3>${line('C|NAGA', 'Livreur 11 à 19', '/ client')}</div>`;
  h += `<div class="card"><h3 style="font-size:17px">Coût des sous-traitants</h3>${C.sousTraitants.filter(x => x !== 'Dream Team').map(x => line('S|' + x, x, '/ point')).join('')}</div>`;
  return h;
};

// --- Chiffre d'affaires ---
V.ca = async () => {
  const seg = S.param.cas || 'jour'; top("Chiffre d'affaires", 'Hors taxes', true);
  const tabs = `<div class="seg"><button class="${seg === 'jour' ? 'on' : ''}" data-act="cas" data-s="jour">Jour</button><button class="${seg === 'mois' ? 'on' : ''}" data-act="cas" data-s="mois">Mois</button></div>`;
  const t = await St.tarifs(); const warn = Object.keys(t).length ? '' : `<div class="card" style="background:#fff4d6;color:#7a4b00">Les tarifs ne sont pas encore saisis : <button class="tb" style="background:#fff;color:#7a4b00" data-go="tarifs">Saisir les tarifs</button></div>`;
  if (seg === 'jour') {
    const d = S.param.cadate || today(), c = await caJour(d), bySite = {};
    c.forfaits.forEach(f => (bySite[f.site] = bySite[f.site] || []).push(f));
    return tabs + warn + `<input class="in" type="date" id="cadate" value="${d}"><div class="card" style="text-align:center;margin-top:12px"><span class="lbl">Chiffre d'affaires</span><div class="big">${eur(c.ca)}</div>
    <div class="row"><span>Coût sous-traitance</span><b style="color:var(--warn)">- ${eur(c.cout)}</b></div><div class="row"><span>Marge</span><b style="color:var(--ok)">${eur(c.marge)}</b></div></div>
    ${Object.entries(bySite).map(([s, L]) => `<div class="card"><h3 style="font-size:16px">${s} · forfaits</h3>${L.map(f => `<div class="row"><span>${esc(f.tour)}</span><b>${eur(f.v)}</b></div>`).join('')}</div>`).join('')}
    ${c.cr.length ? `<div class="card"><h3 style="font-size:16px">Au client livré</h3>${c.cr.map(r => `<div class="row"><span>${esc(r.site)} ${esc(r.tour)} · ${r.livres} livrés${r.k ? `<br><small class="muted">${esc(r.st)} · coût ${eur(r.k)} · marge ${eur(r.v - r.k)}</small>` : ''}</span><b>${eur(r.v)}</b></div>`).join('')}</div>` : ''}
    ${!c.forfaits.length && !c.cr.length ? `<div class="card muted">Rien pour ce jour : planning non validé et aucun compte rendu.</div>` : ''}`;
  }
  const m = S.param.cam || today().slice(0, 7), [y, mo] = m.split('-').map(Number), last = new Date(y, mo, 0).getDate(), days = [];
  for (let i = 1; i <= last; i++) { const d = m + '-' + pad(i); if (d > today()) break; days.push([d, await caJour(d)]); }
  const tot = days.reduce((a, [, c]) => a + c.ca, 0), co = days.reduce((a, [, c]) => a + c.cout, 0), mx = Math.max(1, ...days.map(([, c]) => c.ca));
  const fo = days.reduce((a, [, c]) => a + c.forfaits.reduce((x, f) => x + f.v, 0), 0);
  return tabs + warn + `<input class="in" type="month" id="cam" value="${m}"><div class="kpis" style="margin-top:12px"><div class="kpi"><b>${eur(tot)}</b><span>chiffre d'affaires</span></div><div class="kpi"><b style="color:var(--ok)">${eur(tot - co)}</b><span>marge</span></div></div>
  <div class="card"><div class="row" style="padding-top:0"><span>Forfaits (Boulanger)</span><b>${eur(fo)}</b></div><div class="row"><span>Au client livré</span><b>${eur(tot - fo)}</b></div><div class="row"><span>Sous-traitance</span><b style="color:var(--warn)">- ${eur(co)}</b></div></div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:8px">Jour par jour</h3>${days.map(([d, c]) => `<div style="display:grid;grid-template-columns:70px 1fr 84px;gap:8px;align-items:center;margin:5px 0;font-size:14px"><span>${fshort(d)}</span><span class="bar"><span style="width:${c.ca / mx * 100}%"></span></span><b style="text-align:right;white-space:nowrap">${c.ca ? eur(c.ca) : '-'}</b></div>`).join('')}</div>`;
};

// --- Tableau de bord ---
V.tdb = async () => {
  top('Tableau de bord', fdate(today()), true);
  const us = (await St.users()).filter(u => u.role !== 'gerant'), P = (await St.all('pointages')).filter(p => p.date === today());
  const c = await caJour(today()), open = (await St.all('signalements')).filter(s => s.statut !== 'Réparé');
  const cr = (await St.all('comptesRendus')).filter(x => x.date === today()), absents = us.filter(u => !P.find(p => p.uid === u.id && p.arr));
  return `<button class="card" data-go="ca" style="width:100%;text-align:left;cursor:pointer;color:var(--ink);display:block"><span class="lbl">Chiffre d'affaires du jour (HT)</span><b style="font:800 30px Archivo,sans-serif;color:var(--blue)">${eur(c.ca)}</b> <span style="color:var(--ok);font-weight:600">marge ${eur(c.marge)}</span></button>
  <div class="kpis"><button class="kpi" data-go="pointage" style="border:0;text-align:left;color:inherit;cursor:pointer"><b>${us.length - absents.length} / ${us.length}</b><span>salariés pointés</span></button><button class="kpi" data-go="cr" style="border:0;text-align:left;color:inherit;cursor:pointer"><b>${cr.length}</b><span>comptes rendus</span></button>
  <div class="kpi"><b>${eur(cr.reduce((a, x) => a + num(x.encaisse), 0))}</b><span>encaissé</span></div><button class="kpi" data-go="atelier" style="border:0;text-align:left;color:inherit;cursor:pointer"><b style="color:var(--warn)">${open.length}</b><span>signalement(s) ouvert(s)</span></button></div>
  ${absents.length ? `<div class="card"><h3 style="font-size:16px">Pas encore pointés</h3>${absents.slice(0, 12).map(u => `<div class="row"><span>${esc(u.nom)}</span><span class="pill p-w">${RN[u.role]}</span></div>`).join('')}${absents.length > 12 ? `<p class="muted">et ${absents.length - 12} autres</p>` : ''}</div>` : ''}`;
};

// --- Récap jour et mois (gérant) : qui a fait quoi ---
async function recapJour(date, us, P) { // une ligne par salarié pour ce jour
  const ok = await St.planValide(date), pl = ok ? await St.planning(date) : [];
  return us.map(u => {
    const r = pl.find(x => x.chauffeurs.includes(u.id)), p = P.find(x => x.uid === u.id && x.date === date) || {};
    const b = r ? r.chauffeurs.filter(x => x !== u.id) : [];
    return { u, date, r, p, binome: b, charPrevue: !!(r && (r.charniere || []).includes(u.id)), charFaites: +p.charnieres || 0, min: p.arr && p.dep ? mins(p.arr, p.dep) : 0, absent: !!r && !p.arr };
  });
}
const STAFF = us => us.filter(u => u.role === 'chauffeur' || u.role === 'preparateur');
V.recap = async () => {
  const seg = S.param.rseg || 'jour', us = await St.users(), staff = STAFF(us), P = await St.all('pointages'), nom = id => (us.find(u => u.id === id) || {}).nom || '?';
  const tabs = `<div class="seg"><button class="${seg === 'jour' ? 'on' : ''}" data-act="rseg" data-s="jour">Jour</button><button class="${seg === 'mois' ? 'on' : ''}" data-act="rseg" data-s="mois">Mois</button></div>`;
  if (S.param.ruser) return V.recapSalarie(us, P);
  if (seg === 'jour') {
    const d = S.param.rdate || today(); top('Récap du jour', fdate(d), true);
    const L = await recapJour(d, staff, P), trav = L.filter(x => x.p.arr).length;
    return tabs + `<input class="in" type="date" id="rdate" value="${d}" max="${today()}">
    <div class="kpis" style="margin-top:12px"><div class="kpi"><b>${trav}</b><span>salariés venus</span></div><div class="kpi"><b>${L.filter(x => x.r).length}</b><span>placés au planning</span></div>
    <div class="kpi"><b>${L.reduce((a, x) => a + x.charFaites, 0)}</b><span>charnières effectuées</span></div><div class="kpi"><b style="color:var(--warn)">${L.filter(x => x.absent).length}</b><span>planifiés non pointés</span></div></div>
    <div class="card">${L.map(x => `<button class="row" data-act="ruser" data-id="${x.u.id}"><span><b>${esc(x.u.nom)}</b><br><small class="muted">${x.r ? esc(x.r.site + ' ' + x.r.tour) + (x.r.num ? ' · N° ' + esc(x.r.num) : '') + (x.r.quai ? ' · quai ' + esc(x.r.quai) : '') + (x.binome.length ? ' · avec ' + x.binome.map(nom).map(esc).join(', ') : '') : (x.u.role === 'chauffeur' ? 'Repos / non planifié' : RN[x.u.role])}
     ${x.charPrevue || x.charFaites ? `<br>Charnière : ${x.charPrevue ? 'prévue' : 'non prévue'} · ${x.charFaites} effectuée(s)` : ''}${x.p.ref ? `<br>${esc(x.p.ref)} : ${x.p.nb} produits` : ''}</small></span>
     <span style="text-align:right;white-space:nowrap">${x.p.arr ? x.p.arr + ' → ' + (x.p.dep || '…') + (x.min ? `<br><small class="muted">${dur(x.min)}</small>` : '') : x.absent ? '<span class="pill p-r">Absent ?</span>' : '<span class="muted">-</span>'}</span></button>`).join('')}</div>`;
  }
  const m = S.param.rmois || today().slice(0, 7); top('Récap du mois', m, true);
  const days = []; const [y, mo] = m.split('-').map(Number), last = new Date(y, mo, 0).getDate();
  for (let i = 1; i <= last; i++) { const d = m + '-' + pad(i); if (d > today()) break; days.push(d); }
  const T = {}; staff.forEach(u => T[u.id] = { u, jours: 0, min: 0, sites: {}, charP: 0, charF: 0, prod: 0, abs: 0 });
  for (const d of days) for (const x of await recapJour(d, staff, P)) { const t = T[x.u.id];
    if (x.p.arr) t.jours++; t.min += x.min; if (x.r) t.sites[x.r.site] = (t.sites[x.r.site] || 0) + 1; if (x.charPrevue) t.charP++; t.charF += x.charFaites; t.prod += +x.p.nb || 0; if (x.absent) t.abs++; }
  S.param.rcache = { m, T: Object.values(T).map(t => ({ ...t, u: t.u.id })) };
  const R = Object.values(T), sites = Object.keys(C.sites);
  return tabs + `<input class="in" type="month" id="rmois" value="${m}">
  <div class="kpis" style="margin-top:12px"><div class="kpi"><b>${R.reduce((a, t) => a + Object.values(t.sites).reduce((x, y) => x + y, 0), 0)}</b><span>jours de tournée (tous salariés)</span></div><div class="kpi"><b>${R.reduce((a, t) => a + t.charF, 0)}</b><span>charnières effectuées</span></div></div>
  ${['chauffeur', 'preparateur'].map(ro => `<h3 class="sec">${RN[ro]}s</h3>` + R.filter(t => t.u.role === ro).map(t => `<button class="card" style="width:100%;text-align:left;color:inherit;cursor:pointer;display:block" data-act="ruser" data-id="${t.u.id}">
   <div class="row" style="padding-top:0"><b>${esc(t.u.nom)}</b><span class="pill p-b">${t.jours} j · ${dur(t.min)}</span></div>
   <small class="muted">${ro === 'chauffeur' ? (sites.filter(s => t.sites[s]).map(s => s + ' : ' + t.sites[s]).join(' · ') || 'Aucune tournée') : t.prod + ' produits'}${t.charP || t.charF ? ' · Charnières : ' + t.charF + ' effectuée(s) / ' + t.charP + ' prévue(s)' : ''}${t.abs ? ' · <b style="color:var(--warn)">' + t.abs + ' absence(s)</b>' : ''}</small></button>`).join('')).join('')}
  <button class="btn ghost" data-act="rexport">Exporter le mois (tableur)</button>`;
};
V.recapSalarie = async (us, P) => {
  const u = us.find(x => x.id === S.param.ruser), m = (S.param.rseg === 'jour' ? (S.param.rdate || today()) : (S.param.rmois || today().slice(0, 7))).slice(0, 7);
  top(u.nom, 'Récap de ' + m, 'recap');
  const nom = id => (us.find(x => x.id === id) || {}).nom || '?', [y, mo] = m.split('-').map(Number), last = new Date(y, mo, 0).getDate(); let rows = '', tot = 0, j = 0, cf = 0;
  for (let i = last; i >= 1; i--) { const d = m + '-' + pad(i); if (d > today()) continue; const x = (await recapJour(d, [u], P))[0]; if (!x.r && !x.p.arr) continue;
    tot += x.min; if (x.p.arr) j++; cf += x.charFaites;
    rows += `<div class="row"><span><b>${fshort(d)}</b><br><small class="muted">${x.r ? esc(x.r.site + ' ' + x.r.tour) + (x.binome.length ? ' · avec ' + x.binome.map(nom).map(esc).join(', ') : '') : 'Sans tournée'}${x.charPrevue || x.charFaites ? ' · charnière ' + (x.charPrevue ? 'prévue' : 'non prévue') + ', ' + x.charFaites + ' faite(s)' : ''}${x.p.ref ? ' · ' + esc(x.p.ref) + ' : ' + x.p.nb : ''}</small></span><span style="text-align:right;white-space:nowrap">${x.p.arr ? x.p.arr + ' → ' + (x.p.dep || '…') + (x.min ? `<br><small class="muted">${dur(x.min)}</small>` : '') : '<span class="pill p-r">Absent ?</span>'}</span></div>`; }
  return `<div class="kpis"><div class="kpi"><b>${j}</b><span>jours travaillés</span></div><div class="kpi"><b>${dur(tot)}</b><span>heures</span></div><div class="kpi"><b>${cf}</b><span>charnières effectuées</span></div></div>
  <div class="card">${rows || '<span class="muted">Rien ce mois-ci.</span>'}</div><button class="btn ghost" data-act="rback">← Tous les salariés</button>`;
};
async function exportRecap() {
  const m = S.param.rmois || today().slice(0, 7), us = await St.users(), staff = STAFF(us), P = await St.all('pointages'), nom = id => (us.find(u => u.id === id) || {}).nom || '';
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"', [y, mo] = m.split('-').map(Number), last = new Date(y, mo, 0).getDate();
  const lines = [['Date', 'Salarié', 'Profil', 'Site', 'Tournée', 'N° tournée', 'Quai', 'Binôme', 'Charnière prévue', 'Charnières effectuées', 'Arrivée', 'Départ', 'Durée', 'Référence', 'Produits', 'Absent'].map(q).join(';')];
  for (let i = 1; i <= last; i++) { const d = m + '-' + pad(i); if (d > today()) break;
    for (const x of await recapJour(d, staff, P)) { if (!x.r && !x.p.arr) continue;
      lines.push([d, x.u.nom, RN[x.u.role], x.r && x.r.site, x.r && x.r.tour, x.r && x.r.num, x.r && x.r.quai, x.binome.map(nom).join(', '), x.charPrevue ? 'oui' : '', x.charFaites || '', x.p.arr, x.p.dep, x.min ? dur(x.min) : '', x.p.ref, x.p.nb, x.absent ? 'oui' : ''].map(q).join(';')); } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'recap-' + m + '.csv'; a.click();
}

// --- Notes et avis clients (gérant) ---
const stars = n => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
V.avis = async () => {
  top('Notes et avis clients', 'Satisfaction des livraisons', true);
  const A = (await St.all('avis')).slice().sort((a, b) => b.date.localeCompare(a.date)), us = await St.users(), nom = id => (us.find(u => u.id === id) || {}).nom || '?';
  const d = S.param.avd || today(), site = S.param.avs || Object.keys(C.sites)[0], P = await St.planning(d);
  const moy = L => L.length ? (L.reduce((a, x) => a + x.note, 0) / L.length).toFixed(1).replace('.', ',') : '-';
  const m = today().slice(0, 7), Am = A.filter(x => x.date.startsWith(m));
  const byCh = {}; A.forEach(x => (x.chauffeurs || []).forEach(c => (byCh[c] = byCh[c] || []).push(x)));
  const f = S.param.avf || 'tous', L = f === 'tous' ? A : f === 'neg' ? A.filter(x => x.note <= 2) : A.filter(x => (x.chauffeurs || []).includes(f));
  return `<div class="kpis"><div class="kpi"><b>${moy(Am)} / 5</b><span>moyenne du mois (${Am.length} avis)</span></div><div class="kpi"><b style="color:var(--warn)">${Am.filter(x => x.note <= 2).length}</b><span>avis négatifs ce mois</span></div></div>
  <details class="card"${A.length ? '' : ' open'}><summary style="cursor:pointer;font-weight:700">+ Ajouter un avis client</summary><form id="f-avis">
   <div class="g2"><span><span class="lbl">Date</span><input class="in" type="date" id="avd" name="date" value="${d}" max="${today()}"></span><span><span class="lbl">Site</span><select class="in" id="avs" name="site">${Object.keys(C.sites).map(x => `<option${x === site ? ' selected' : ''}>${x}</option>`).join('')}</select></span></div>
   <span class="lbl">Tournée</span><select class="in" name="tour">${C.sites[site].map(t => { const r = P.find(x => x.site === site && x.tour === t); return `<option value="${esc(t)}">${esc(t)}${r && r.chauffeurs.length ? ' · ' + r.chauffeurs.map(nom).map(esc).join(' + ') : ''}</option>`; }).join('')}</select>
   <p class="muted" style="margin:4px 0 0">Le ou les chauffeurs sont repris du planning de ce jour.</p>
   <span class="lbl">Client ou source de l'avis</span><input class="in" name="client" placeholder="ex. Boulanger, NAGA, client final…">
   <span class="lbl">Note</span><div class="seg" id="notes">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${n === (S.param.avn || 5) ? 'on' : ''}" data-act="avn" data-n="${n}" style="color:${n <= 2 ? 'var(--warn)' : 'var(--ink)'}">${n} ★</button>`).join('')}</div>
   <span class="lbl">Commentaire</span><textarea class="in" name="com" placeholder="Ce que le client a dit"></textarea>
   <button class="btn sm" type="submit">Enregistrer l'avis</button></form></details>
  ${Object.keys(byCh).length ? `<div class="card"><h3 style="font-size:16px">Moyenne par chauffeur</h3>${Object.entries(byCh).sort((a, b) => moy(b[1]).localeCompare(moy(a[1]))).map(([c, L]) => `<div class="row"><span>${esc(nom(c))}</span><b>${moy(L)} / 5 <small class="muted">(${L.length})</small></b></div>`).join('')}</div>` : ''}
  <div class="seg" style="flex-wrap:wrap"><button class="${f === 'tous' ? 'on' : ''}" data-act="avf" data-s="tous">Tous (${A.length})</button><button class="${f === 'neg' ? 'on' : ''}" data-act="avf" data-s="neg">Négatifs</button></div>
  ${L.length ? L.map(x => `<div class="card"><div class="row" style="padding-top:0"><span><b>${esc(x.site)} ${esc(x.tour)}</b><br><small class="muted">${fshort(x.date)}${x.client ? ' · ' + esc(x.client) : ''}</small></span><b style="color:${x.note <= 2 ? 'var(--warn)' : 'var(--orange)'};white-space:nowrap">${stars(x.note)}</b></div>
   ${x.com ? `<p style="margin:6px 0">${esc(x.com)}</p>` : ''}<small class="muted">${(x.chauffeurs || []).length ? 'Chauffeur(s) : ' + x.chauffeurs.map(nom).map(esc).join(', ') : 'Aucun chauffeur au planning'}</small>
   <button class="btn ghost sm" data-act="delavis" data-id="${x.id}">Supprimer</button></div>`).join('') : '<div class="card muted">Aucun avis pour le moment.</div>'}`;
};

// --- Salariés ---
V.salaries = async () => {
  top('Salariés', 'Comptes et profils', true);
  const us = await St.users();
  let h0 = '';
  if (!C.modeTest) {
    const n = S.param.nouveau, codes = await St.codesActivation();
    h0 = (n ? `<div class="card" style="border:2px solid var(--ok)"><b>${esc(n.nom)} est créé</b><div class="row"><span>Identifiant</span><b>${esc(n.lg)}</b></div><div class="row"><span>Code d'activation</span><b style="font-size:22px;letter-spacing:2px">${esc(n.c)}</b></div><p class="muted" style="margin:6px 0 0">Donne-lui ce code en main propre. À sa première connexion, il choisit son code personnel.</p></div>` : '') +
    `<details class="card"${us.length <= 2 ? ' open' : ''}><summary style="cursor:pointer;font-weight:700">+ Ajouter un salarié</summary><form id="f-sal"><span class="lbl">Prénom et nom</span><input class="in" name="nom" required placeholder="ex. Karim Dupont">
     <span class="lbl">Profil</span><select class="in" name="role"><option value="chauffeur">Chauffeur</option><option value="preparateur">Préparateur</option><option value="atelier">Atelier</option><option value="gerant">Gérant</option></select>
     <button class="btn sm" type="submit">Créer et obtenir le code d'activation</button></form></details>` +
    (codes.length ? `<div class="card"><b>Comptes pas encore activés (${codes.length})</b>${codes.map(x => `<div class="row"><span>${esc(x.nom)}<br><small class="muted">identifiant ${esc(x.login)}</small></span><b style="letter-spacing:1px">${esc(x.code)}</b></div>`).join('')}</div>` : '');
  }
  return `<p class="muted" style="margin-top:0">${C.modeTest ? 'Mode test : les noms saisis ici restent sur ce téléphone. Les vrais comptes seront créés avec Supabase.' : 'Le salarié se connecte avec son identifiant puis son code personnel. Code oublié ou nouveau téléphone : bouton « Nouveau code ».'}</p>` + h0 +
  `<button class="btn ghost sm" style="margin:0 0 12px" data-act="prenoms">Identifiants = prénoms</button>` +
  (isG() ? `<details class="card"><summary style="cursor:pointer;font-weight:600">Importer la configuration</summary><p class="muted">${C.modeTest ? 'Colle ici le texte de configuration (salariés et tarifs). Les données de test de ce téléphone seront effacées.' : 'Colle ici le texte de configuration : les salariés qui manquent sont créés (avec leur code d\'activation), les tarifs et les véhicules sont enregistrés. Les comptes existants ne sont pas modifiés.'}</p><textarea class="in" id="cfg" rows="5" placeholder="MDT-CONFIG {...} ou MDT-PARC {...}"></textarea><button class="btn sm" data-act="import">Importer</button></details>` : '') +
  ['gerant', 'atelier', 'chauffeur', 'preparateur'].map(r => `<h3 class="sec">${RN[r]}s</h3><div class="card">${us.filter(u => u.role === r).map(u => `<div style="padding:6px 0;border-bottom:1px solid var(--line)">${u.bloque_jusqua && new Date(u.bloque_jusqua) > new Date() ? `<span class="pill" style="background:var(--warn);color:#fff;margin-bottom:4px;display:inline-block">Compte bloqué (codes faux) — « Nouveau code » pour le débloquer</span>` : ''}<input class="in" data-uname="${u.id}" value="${esc(u.nom)}" aria-label="Nom"><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><small class="muted" style="flex:none">Identifiant</small><input class="in" style="min-height:38px;padding:6px 10px" data-ulogin="${u.id}" value="${esc(u.login)}" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Identifiant de ${esc(u.nom)}">${!C.modeTest && u.id !== S.me.id ? `<button class="tb" style="background:var(--bg);color:var(--ink);font-size:12px;width:auto;padding:0 10px;flex:none" data-act="newcode" data-id="${u.id}">Nouveau code</button>` : ''}</div></div>`).join('')}</div>`).join('');
};

// --- Bulletins ---
V.bulletins = async () => {
  top('Bulletins', isG() ? 'Dépôt des bulletins' : 'Mes bulletins', true);
  return `<div class="card" style="text-align:center">${I.doc.replace('<svg', '<svg style="width:48px;height:48px;color:var(--blue)"')}<h3 style="margin:10px 0 6px">Bientôt disponible</h3><p class="muted">L'espace bulletins sera ouvert avec la base sécurisée (Supabase) : chaque salarié verra uniquement ses propres bulletins.</p></div>`;
};

// ---------- rendu ----------
async function render() {
  const v = !S.me ? (S.loginUser ? 'pin' : 'login') : S.view;
  let html; try { html = await (V[v] || V.home)(); }
  catch (e) { console.error(e); html = `<div class="card" style="text-align:center"><h3>Connexion impossible</h3><p class="muted">Vérifie ton réseau puis réessaie.</p><button class="btn" data-go="${esc(v)}">Réessayer</button></div>`; }
  $('main').innerHTML = html;
  window.scrollTo(0, 0);
}
const go = v => { S.view = v; S.param = { pdate: S.param.pdate }; render(); };

function compress(file) {
  return new Promise(res => { const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => {
    const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .6)); }; img.onerror = () => res(null); img.src = r.result; }; r.readAsDataURL(file); });
}

async function login(u) { S.me = u; S.loginUser = null; S.pin = ''; try { localStorage.setItem('mdt.session', u.id); } catch (e) {} go('home'); }

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-go],[data-act]'); if (!b) return;
  if (b.dataset.go) return go(b.dataset.go);
  const a = b.dataset.act, id = b.dataset.id;
  if (a === 'logout') { S.me = null; S.loginUser = null; try { localStorage.removeItem('mdt.session'); } catch (e) {} if (!C.modeTest) await St.deconnecter(); return render(); }
  if (a === 'cancelpin') { S.loginUser = null; S.pin = ''; S.pinErr = ''; return render(); }
  if (a === 'pd') { const d = b.dataset.d; S.pin = d === '⌫' ? S.pin.slice(0, -1) : (S.pin + d).slice(0, 6); if (S.pin.length === 6) { if (C.modeTest) return login(S.loginUser);
    const pin = S.pin; S.pin = ''; S.pinErr = '';
    let r; try { r = await St.connecter(S.loginUser.id, pin); } catch (e) { r = { erreur: 'reseau' }; }
    if (r.ok) { const me = await St.moi(); if (me) return login(me); }
    S.pinErr = r.erreur === 'bloque' ? 'Trop d\'erreurs : réessaie dans ' + r.minutes + ' min'
      : r.erreur === 'bloque_gerant' ? 'Compte bloqué : demande un nouveau code au gérant'
      : r.erreur === 'faux' ? 'Code incorrect' + (r.essais <= 2 ? ' (encore ' + r.essais + ' essai' + (r.essais > 1 ? 's' : '') + ' avant blocage)' : ', réessaie')
      : r.erreur === 'reseau' ? 'Pas de connexion internet ?' : 'Code incorrect, réessaie'; } else S.pinErr = ''; return render(); }
  if (a === 'arr') { b.disabled = true; b.textContent = 'Enregistrement de la position…'; const pos = await position(); let r; try { r = C.modeTest ? await St.add('pointages', { uid: S.me.id, date: today(), arr: hm(), arrPos: pos }) : await St.pointerArrivee(pos); } catch (e) { toast(/deja/.test(e.message) ? 'Arrivée déjà pointée aujourd\'hui' : 'Erreur, réessaie'); return render(); } toast('Arrivée enregistrée à ' + r.arr + (pos ? '' : ' (sans position)')); return render(); }
  if (a === 'dep') { const p = { dep: hm() }; if ($('nch') && $('nch').value !== '') p.charnieres = Math.max(0, parseInt($('nch').value) || 0); b.disabled = true; b.textContent = 'Enregistrement de la position…'; p.depPos = await position(); if ($('ref')) { p.ref = $('ref').value; p.nb = Math.max(0, parseInt($('nb').value) || 0); } try { if (C.modeTest) await St.update('pointages', id, p); else { const { dep, depPos, ...extra } = p; await St.pointerDepart(id, depPos, extra); } } catch (e) { toast(/deja/.test(e.message) ? 'Départ déjà pointé' : /trop_tard/.test(e.message) ? 'Arrivée trop ancienne : vois avec le gérant' : 'Erreur, réessaie'); return render(); } toast('Départ enregistré, bonne soirée'); return render(); }
  if (a === 'prenoms') {
    // identifiant = prénom (sans accent, en minuscules) ; si deux salariés ont le même prénom : prénom.initiale du nom
    const us = await St.users(), sl = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
    const pre = u => sl(u.nom.split(' ')[0]), nomf = u => sl(u.nom.split(' ').slice(1).join(''));
    const cnt = {}; us.forEach(u => cnt[pre(u)] = (cnt[pre(u)] || 0) + 1);
    if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer : changer les ' + us.length + ' identifiants'; b.style.background = 'var(--orange)'; b.style.color = '#fff'; return; }
    for (const u of us) await St.updateUser(u.id, { login: cnt[pre(u)] > 1 ? pre(u) + '.' + nomf(u).slice(0, 1) : pre(u) });
    toast('Identifiants changés'); return render();
  }
  if (a === 'import') {
    let cfg; try { cfg = JSON.parse($('cfg').value.trim().replace(/^MDT-(CONFIG|PARC)\s*/, '')); } catch (e) { return toast('Texte de configuration illisible'); }
    if (cfg && !cfg.users && Array.isArray(cfg.parc)) {
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer : remplacer le parc par ' + cfg.parc.length + ' véhicules'; b.style.background = 'var(--orange)'; return; }
      await St.importParc(cfg.parc); toast(cfg.parc.length + ' véhicules importés'); return render();
    }
    if (!cfg || !Array.isArray(cfg.users) || !cfg.users.length) return toast('Aucun salarié dans le texte');
    if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer : importer ' + cfg.users.length + ' salariés et les tarifs'; b.style.background = 'var(--orange)'; return; }
    if (!C.modeTest) {
      b.disabled = true; b.textContent = 'Import en cours…';
      let n; try { n = await St.importConfig(cfg); } catch (e) { b.disabled = false; b.textContent = 'Importer'; delete b.dataset.ok; return toast('Erreur : ' + e.message); }
      toast(n + ' compte(s) créé(s), tarifs' + (cfg.parc ? ' et véhicules' : '') + ' enregistrés'); return render();
    }
    await St.importConfig(cfg); S.me = null; try { localStorage.removeItem('mdt.session'); } catch (e) {}
    toast('Configuration importée : reconnecte-toi'); return render();
  }
  if (a === 'newcode') {
    if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer'; b.style.background = 'var(--orange)'; b.style.color = '#fff'; return; }
    const u = (await St.users()).find(x => x.id === id), c = await St.nouveauCode(id); S.param.nouveau = { nom: u.nom, lg: u.login, c }; toast('Nouveau code créé'); return render();
  }
  if (a === 'vu') { await St.setVu(b.dataset.d, S.me.id, b.dataset.sig, hm()); toast('Merci, c\'est noté'); return render(); }
  if (a === 'puser') { S.param.puser = id; return render(); }
  if (a === 'pback') { delete S.param.puser; return render(); }
  if (a === 'export') return exportMois();
  if (a === 'valid') { await St.setPlanning(S.param.draftDate, S.param.draft, true); toast('Planning validé et envoyé'); return render(); }
  if (a === 'ssite') { S.param.ssite = b.dataset.s; delete S.param.edit; return render(); }
  if (a === 'edit') { S.param.edit = b.dataset.t; return render(); }
  if (a === 'ecancel') { delete S.param.edit; return render(); }
  if (a === 'edel' || a === 'esave') {
    const site = S.param.ssite || Object.keys(C.sites)[0], t = b.dataset.t;
    let D = S.param.draft.filter(r => !(r.site === site && r.tour === t));
    if (a === 'esave') {
      const ids = [$('ch0').value, $('ch1').value].filter(Boolean).filter((x, i, A) => A.indexOf(x) === i);
      const stv = $('est').value;
      if (!ids.length && stv === 'Dream Team') { toast('Choisis au moins un salarié ou un sous-traitant'); return; }
      const moved = D.filter(r => r.chauffeurs.some(x => ids.includes(x)));
      D = D.map(r => ({ ...r, chauffeurs: r.chauffeurs.filter(x => !ids.includes(x)) })).filter(r => r.chauffeurs.length);
      const ids0 = [$('ch0').value, $('ch1').value], charniere = ids0.filter((x, i) => x && $('cc' + i).checked);
      D.push({ site, tour: t, heure: $('eh').value, chauffeurs: ids, st: stv, charniere, heureCharniere: charniere.length ? C.heureCharniere : '', quai: $('equai') ? $('equai').value.trim() : '', num: $('enum') ? $('enum').value.trim() : '' });
      if (moved.length) toast('Chauffeur déplacé de ' + moved.map(r => r.site + ' ' + r.tour).join(', '));
    }
    S.param.draft = D; delete S.param.edit; return render();
  }
  if (a === 'credit') { S.param.crEdit = true; return render(); }
  if (a === 'crsite') { S.param.crsite = b.dataset.s; return render(); }
  if (a === 'vseg') { S.param.vseg = b.dataset.s; return render(); }
  if (a === 'aseg') { S.param.aseg = b.dataset.s; return render(); }
  if (a === 'cas') { S.param.cas = b.dataset.s; return render(); }
  if (a === 'st') { const s = (await St.all('signalements')).find(x => x.id === id); await St.update('signalements', id, { statut: s.statut === 'À traiter' ? 'Pris en charge' : 'Réparé' }); return render(); }
  if (a === 'avn') { S.param.avn = +b.dataset.n; document.querySelectorAll('#notes button').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (a === 'rseg') { S.param.rseg = b.dataset.s; return render(); }
  if (a === 'ruser') { S.param.ruser = id; return render(); }
  if (a === 'rback') { delete S.param.ruser; return render(); }
  if (a === 'rexport') return exportRecap();
  if (a === 'avf') { S.param.avf = b.dataset.s; return render(); }
  if (a === 'delavis') { if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer la suppression'; return; } await St.remove('avis', id); return render(); }
  if (a === 'pf') { S.param.pf = b.dataset.s; return render(); }
  if (a === 'addveh') { await St.add('parc', { nom: 'Nouveau véhicule', cat: '' }); return render(); }
  if (a === 'delveh') { if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Supprimer ?'; b.style.width = 'auto'; return; } await St.remove('parc', id); return render(); }
});

document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'pdate') { S.param.pdate = t.value; delete S.param.puser; return render(); }
  if (t.id === 'sdate') { S.param.sdate = t.value; delete S.param.edit; return render(); }
  if (t.id === 'cadate') { S.param.cadate = t.value; return render(); }
  if (t.id === 'cam') { S.param.cam = t.value; return render(); }
  if (t.id === 'rdate') { S.param.rdate = t.value; return render(); }
  if (t.id === 'rmois') { S.param.rmois = t.value; return render(); }
  if (t.id === 'avd') { S.param.avd = t.value; return render(); }
  if (t.id === 'avs') { S.param.avs = t.value; return render(); }
  if (t.id === 'pm') { S.param.pm = t.value; return render(); }
  if (d.tar != null) { await St.setTarif(d.tar, t.value === '' ? undefined : num(t.value)); return toast('Prix enregistré'); }
  if (d.pid) { const f = t.files[0]; if (!f) return; const ph = await compress(f); try { if (C.modeTest) { const q = (await St.all('pointages')).find(x => x.id === d.pid) || {}; await St.update('pointages', d.pid, { photos: [...(q.photos || []), ph] }); } else await St.photoPointage(d.pid, ph); } catch (e) { toast(/trois/.test(e.message) ? '3 photos maximum par pointage' : 'Erreur, réessaie'); return render(); } toast('Photo enregistrée'); return render(); }
  if (d.vch != null) { await St.update('parc', d.vch, { chauffeur: t.value || null }); return toast(t.value ? 'Chauffeur attribué' : 'Attribution retirée'); }
  if (d.veh) { await St.update('parc', d.veh, { nom: t.value.trim() || 'Sans nom' }); return toast('Véhicule renommé'); }
  if (d.ulogin) {
    const v = t.value.trim().toLowerCase().replace(/\s+/g, ''), us = await St.users(), u = us.find(x => x.id === d.ulogin);
    if (!v) { t.value = u.login; return toast('Identifiant vide'); }
    if (us.some(x => x.id !== u.id && x.login === v)) { t.value = u.login; return toast('Identifiant déjà utilisé'); }
    await St.updateUser(u.id, { login: v }); t.value = v; return toast('Identifiant modifié : ' + v);
  }
  if (d.uname) { await St.updateUser(d.uname, { nom: t.value.trim() || 'Sans nom' }); return toast('Nom enregistré'); }
});

document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, F = Object.fromEntries(new FormData(f));
  if (f.id === 'f-login' && !C.modeTest) {
    const v = $('uid').value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z.]/g, '');
    if (!v) return;
    let r; try { r = await St.etatLogin(v); } catch (e) { $('err').textContent = 'Pas de connexion internet ?'; return; }
    if (!r.id) { $('err').textContent = 'Prénom inconnu. Si un collègue a le même prénom, ajoute l\'initiale de ton nom (ex. ' + v.split('.')[0] + '.d)'; return; }
    S.loginUser = { id: r.id, nom: r.nom, active: r.active, login: v }; S.pin = ''; S.pinErr = ''; return render();
  }
  if (f.id === 'f-act') {
    const code = $('acode').value.trim(), pin = $('apin').value.trim(), err = m => $('err').textContent = m;
    if (!/^\d{6}$/.test(pin)) return err('Ton code personnel doit faire 6 chiffres');
    if (pin !== $('apin2').value.trim()) return err('Les deux codes ne sont pas pareils');
    if (/^(\d)\1{5}$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin)) return err('Code trop simple, choisis-en un autre');
    let id; try { id = await St.activer(S.loginUser.login, code, pin); } catch (e) { return err(/bloque/.test(e.message) ? 'Trop d\'essais : demande un nouveau code au gérant' : /deja/.test(e.message) ? 'Compte déjà activé : reviens en arrière et tape ton code' : 'Erreur, réessaie'); }
    if (!id) return err('Code d\'activation incorrect');
    if ((await St.connecter(id, pin)).ok) { const me = await St.moi(); if (me) return login(me); }
    return err('Compte activé : reviens en arrière et connecte-toi');
  }
  if (f.id === 'f-sal') {
    const nom = F.nom.trim().replace(/\s+/g, ' '), sl = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
    if (!nom) return;
    const us = await St.users(), pre = sl(nom.split(' ')[0]), ini = sl(nom.split(' ').slice(1).join('')).slice(0, 1);
    let lg = pre; if (us.some(u => u.login === lg)) lg = pre + '.' + (ini || 'b');
    if (us.some(u => u.login === lg)) return toast('Identifiant ' + lg + ' déjà pris : change-le ensuite dans la liste');
    try { const c = await St.creerSalarie(lg, nom, F.role, F.role === 'gerant' ? 'salaries' : null); S.param.nouveau = { nom, lg, c }; } catch (e) { return toast('Erreur : ' + e.message); }
    return render();
  }
  if (f.id === 'f-login') {
    const us = await St.users(), sl = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z.]/g, ''), v = sl($('uid').value.trim());
    // identifiant exact, sinon le prénom seul s'il n'y a qu'un salarié avec ce prénom
    let u = us.find(x => x.login.toLowerCase() === v);
    if (!u) { const m = us.filter(x => x.login.split('.')[0] === v || sl(x.nom.split(' ')[0]) === v); if (m.length === 1) u = m[0]; else if (m.length > 1) { $('err').textContent = 'Plusieurs salariés s\'appellent ainsi : ajoute l\'initiale du nom (ex. ' + v + '.d)'; return; } }
    if (!u) { $('err').textContent = 'Identifiant inconnu'; return; } S.loginUser = u; S.pin = ''; return render();
  }
  if (f.id === 'f-cr') {
    const v = { livres: +F.livres || 0, absents: +F.absents || 0, refuses: +F.refuses || 0, encaisse: num(F.encaisse) }, T = S.param.crTarget;
    if (T && T.id) { await St.update('comptesRendus', T.id, v); S.param.crEdit = false; toast('Compte rendu corrigé'); return render(); }
    try {
      if (T) await St.add('comptesRendus', { uid: S.me.id, date: today(), site: T.site, tour: T.tour, st: 'Dream Team', ...v });
      else await St.add('comptesRendus', { uid: S.me.id, date: today(), site: F.site, tour: F.tour, st: F.st, ...v });
    } catch (e) {
      if (/cr_une_par_tournee|duplicate/i.test(e.message)) { toast('Compte rendu déjà envoyé pour cette tournée'); return render(); }
      throw e;
    }
    toast('Compte rendu envoyé'); return render();
  }
  if (f.id === 'f-plein') { await St.add('pleins', { uid: S.me.id, date: today(), heure: hm(), vehicule: F.vehicule, litres: num(F.litres), km: +F.km || 0 }); toast('Plein enregistré'); return go('home'); }
  if (f.id === 'f-sig') {
    const file = $('photo').files[0], photo = file ? await compress(file) : null;
    await St.add('signalements', { uid: S.me.id, date: today(), heure: hm(), vehicule: F.vehicule, type: F.type, desc: F.desc.trim(), photo, statut: 'À traiter' });
    toast("Signalement envoyé à l'atelier"); return go('home');
  }
  if (f.id === 'f-avis') {
    const r = (await St.planning(F.date)).find(x => x.site === F.site && x.tour === F.tour);
    await St.add('avis', { by: S.me.id, date: F.date, site: F.site, tour: F.tour, chauffeurs: r ? r.chauffeurs : [], client: F.client.trim(), note: S.param.avn || 5, com: F.com.trim() });
    S.param.avn = 5; toast('Avis enregistré'); return render();
  }
  if (f.id === 'f-int') { await St.add('interventions', { uid: S.me.id, date: today(), vehicule: F.vehicule, travaux: F.travaux.trim() }); toast('Intervention enregistrée'); return render(); }
});

async function exportMois() {
  const m = (S.param.pdate || today()).slice(0, 7), us = await St.users(), P = (await St.all('pointages')).filter(p => p.date.startsWith(m)).sort((a, b) => a.date.localeCompare(b.date));
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const lines = [['Date', 'Salarié', 'Profil', 'Arrivée', 'Départ', 'Durée', 'Référence', 'Produits', 'Charnières', 'Position arrivée', 'Position départ'].map(q).join(';')];
  P.forEach(p => { const u = us.find(x => x.id === p.uid) || {}; lines.push([p.date, u.nom, RN[u.role], p.arr, p.dep, p.arr && p.dep ? dur(mins(p.arr, p.dep)) : '', p.ref, p.nb, p.charnieres, p.arrPos ? p.arrPos.lat + ',' + p.arrPos.lng : '', p.depPos ? p.depPos.lat + ',' + p.depPos.lng : ''].map(q).join(';')); });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'pointage-' + m + '.csv'; a.click();
}

// démarrage
(async () => {
  if (C.modeTest) $('testbar').hidden = false;
  if (C.modeTest) { let sid = null; try { sid = localStorage.getItem('mdt.session'); } catch (e) {}
    const u = sid && (await St.users()).find(x => x.id === sid); if (u) S.me = u; }
  else { try { S.me = await St.moi(); } catch (e) { S.me = null; } }
  render();
})();
})();
