// Mon Dream Team — couche de données (base Supabase sécurisée, serveur à Paris)
// Chaque salarié ne reçoit de la base que ce que ses droits lui permettent de voir.
// Les écrans appellent les mêmes fonctions qu'en mode test.

(function () {
  const C = window.MDT_CONFIG;
  const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'mdt.auth' } });

  // petit cache : un écran lit souvent la même liste plusieurs fois ; toute écriture le vide
  let cache = {};
  const memo = (k, f) => { const c = cache[k]; if (c && Date.now() - c.t < 3000) return c.p; const p = f(); cache[k] = { t: Date.now(), p }; p.catch(() => delete cache[k]); return p; };
  const clear = () => { cache = {}; };
  const ok = ({ data, error }) => { if (error) { console.error(error); throw new Error(error.message); } return data; };

  const emailOf = id => id + '@comptes.mondreamteam.fr';
  const fromEl = r => ({ ...r.data, id: r.id, uid: r.uid, date: r.date });
  const toEl = (name, o) => {
    const { id, uid, date, ...data } = o;
    return { coll: name, uid: uid || (name === 'avis' ? o.by : null) || null, date: date || null, data };
  };

  window.Store = {
    sb,
    // ---------- connexion ----------
    async session() { const { data } = await sb.auth.getSession(); return data.session; },
    async moi() {
      const s = await this.session(); if (!s) return null;
      const r = await sb.from('salaries').select('id,login,nom,role,focus,actif,active').eq('id', s.user.id).maybeSingle();
      return r.data && r.data.actif ? r.data : null;
    },
    async etatLogin(login) { return ok(await sb.rpc('etat_login', { p_login: login })) || {}; },
    async activer(login, code, pin) { return ok(await sb.rpc('activer_compte', { p_login: login, p_code: code, p_pin: pin })); },
    // le code personnel est vérifié par la base (blocage après erreurs) ; elle renvoie une clé de connexion à usage unique
    async connecter(id, pin) {
      const r = ok(await sb.rpc('connexion', { p_id: id, p_pin: pin })) || {};
      if (!r.ok) return r;
      const { error } = await sb.auth.signInWithPassword({ email: emailOf(id), password: r.secret }); clear();
      return error ? { erreur: 'reseau' } : { ok: true };
    },
    async pointerArrivee(pos) { const r = ok(await sb.rpc('pointer_arrivee', { p_pos: pos })); clear(); return { ...r.data, id: r.id, uid: r.uid, date: r.date }; },
    async pointerDepart(id, pos, extra) { const r = ok(await sb.rpc('pointer_depart', { p_id: id, p_pos: pos, p_extra: extra || {} })); clear(); return { ...r.data, id: r.id, uid: r.uid, date: r.date }; },
    async crDejaEnvoye(date, site, tour) { return ok(await sb.rpc('cr_deja_envoye', { p_date: date, p_site: site, p_tour: tour })); },
    async photoPointage(id, photo) { ok(await sb.rpc('photo_pointage', { p_id: id, p_photo: photo })); clear(); },
    async deconnecter() { clear(); await sb.auth.signOut({ scope: 'local' }); },
    // ---------- salariés (gérant) ----------
    async creerSalarie(login, nom, role, focus) { const c = ok(await sb.rpc('creer_salarie', { p_login: login, p_nom: nom, p_role: role, p_focus: focus || null })); clear(); return c; },
    async nouveauCode(id) { const c = ok(await sb.rpc('reinitialiser_code', { p_id: id })); clear(); return c; },
    async codesActivation() { return ok(await sb.rpc('codes_activation')) || []; },

    // ---------- mêmes fonctions qu'en mode test ----------
    async users() { return memo('users', async () => ok(await sb.from('salaries').select('id,login,nom,role,focus,actif,active,echecs,bloque_jusqua').eq('actif', true).order('nom'))); },
    async updateUser(id, patch) { ok(await sb.from('salaries').update(patch).eq('id', id)); clear(); },
    async all(name) { return memo('all:' + name, async () => ok(await sb.from('elements').select('id,uid,date,data').eq('coll', name).order('created_at')).map(fromEl)); },
    async add(name, obj) { const r = ok(await sb.from('elements').insert(toEl(name, obj)).select('id,uid,date,data').single()); clear(); return fromEl(r); },
    async update(name, id, patch) { const p = {}; for (const k in patch) p[k] = patch[k] === undefined ? null : patch[k]; ok(await sb.rpc('maj_element', { p_id: id, p_patch: p })); clear(); },
    async remove(name, id) { ok(await sb.from('elements').delete().eq('id', id)); clear(); },
    async planning(date) { return memo('pl:' + date, async () => ok(await sb.from('planning_lignes').select('site,tour,chauffeurs,data').eq('date', date)).map(r => ({ ...r.data, site: r.site, tour: r.tour, chauffeurs: r.chauffeurs || [] }))); },
    async setPlanning(date, rows, valide) { ok(await sb.rpc('enregistrer_planning', { p_date: date, p_lignes: rows, p_valide: !!valide })); clear(); },
    async planValide(date) { return memo('pv:' + date, async () => { const r = ok(await sb.from('planning_jours').select('valide').eq('date', date).maybeSingle()); return !!(r && r.valide); }); },
    async vus(date) { return memo('vus:' + date, async () => { const o = {}; ok(await sb.from('vus').select('uid,sig,h').eq('date', date)).forEach(v => o[v.uid] = { sig: v.sig, h: v.h }); return o; }); },
    async setVu(date, uid, sig, h) { ok(await sb.from('vus').upsert({ date, uid, sig, h })); clear(); },
    async tarifs() { return memo('tarifs', async () => { const o = {}; ok(await sb.from('tarifs').select('k,v')).forEach(t => o[t.k] = +t.v); return o; }); },
    async setTarif(k, v) { if (v === undefined) ok(await sb.from('tarifs').delete().eq('k', k)); else ok(await sb.from('tarifs').upsert({ k, v })); clear(); },
    // Import des véhicules (gérant) : remplace la liste du parc. [[nom ou immatriculation, identifiant du chauffeur ou '']]
    async importParc(parc) {
      const us = await this.users();
      const find = l => l && (us.find(x => x.login === l) || us.find(x => x.login.split('.')[0] === l));
      ok(await sb.from('elements').delete().eq('coll', 'parc'));
      ok(await sb.from('elements').insert(parc.map(([nom, l]) => { const u = find(l); return { coll: 'parc', data: { nom, cat: '', chauffeur: u ? u.id : null } }; })));
      clear();
    },
    // Import de la configuration (gérant) : crée les salariés qui manquent (sans toucher aux comptes existants),
    // enregistre les tarifs et, si présent, le parc. Retourne le nombre de comptes créés.
    async importConfig(cfg) {
      const us = await this.users(), have = new Set(us.map(u => u.login)), haveNom = new Set(us.map(u => u.nom.toLowerCase()));
      let n = 0;
      for (const [login, nom, role, focus] of cfg.users) {
        if (have.has(login) || haveNom.has(nom.toLowerCase())) continue;
        await this.creerSalarie(login, nom, role, focus || (role === 'gerant' ? 'salaries' : null)); n++;
      }
      const T = cfg.tarifs || {}, rows = Object.keys(T).map(k => ({ k, v: T[k] }));
      if (rows.length) ok(await sb.from('tarifs').upsert(rows));
      clear();
      if (Array.isArray(cfg.parc)) await this.importParc(cfg.parc);
      return n;
    }
  };
})();
