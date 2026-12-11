// Mon Dream Team — couche de données
// Mode test : tout est gardé dans ce navigateur (localStorage).
// Pour passer sur Supabase, on remplace l'intérieur de ces fonctions
// sans toucher aux écrans : elles sont déjà asynchrones.

(function () {
  const KEY = 'mdt.v1';
  const C = window.MDT_CONFIG;

  function blank() {
    const parc = [];
    C.parc.forEach(([cat, n]) => { for (let i = 1; i <= n; i++) parc.push({ id: uid(), nom: cat + ' ' + i, cat }); });
    return {
      users: C.comptesTest.map(u => ({ ...u })),
      pointages: [],      // {id, uid, date, arr, dep, ref, nb}
      planning: {},       // date -> [{site, tour, heure, chauffeurs:[uid, uid]}]
      planValide: {},     // date -> true
      vus: {},            // date -> {uid: {h: heure, sig}} : planning vu par le salarié
      comptesRendus: [],  // {id, uid, date, site, tour, st, livres, absents, refuses, encaisse}
      pleins: [],         // {id, uid, date, heure, vehicule, litres, km}
      signalements: [],   // {id, uid, date, heure, vehicule, type, desc, photo, statut}
      interventions: [],
      avis: [],           // {id, by, date, site, tour, chauffeurs, client, note 1-5, com}  // {id, uid, date, vehicule, travaux, signalementId}
      parc,
      tarifs: {}          // clé -> prix HT
    };
  }
  // parc : [[nom ou immatriculation, identifiant du chauffeur ou '']]
  function parcFrom(parc, users) { return parc.map(([nom, login]) => { const u = login && (users.find(x => x.login === login) || users.find(x => x.login.split('.')[0] === login) || users.find(x => x.login === login.split('.')[0])); return { id: uid(), nom, cat: '', chauffeur: u ? u.id : null }; }); }
  function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { db = blank(); }
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { alert("Mémoire du téléphone pleine : supprime des photos ou réinitialise le mode test."); return false; }
  };

  const list = name => db[name];
  window.Store = {
    uid,
    async users() { return db.users; },
    async updateUser(id, patch) { Object.assign(db.users.find(u => u.id === id), patch); save(); },
    async all(name) { if (!db[name]) db[name] = []; return list(name); },
    async add(name, obj) { const o = { id: uid(), ...obj }; (db[name] = db[name] || []).push(o); save(); return o; },
    async update(name, id, patch) { const o = list(name).find(x => x.id === id); if (o) Object.assign(o, patch); save(); return o; },
    async remove(name, id) { db[name] = list(name).filter(x => x.id !== id); save(); },
    // planning : [{site, tour, heure, chauffeurs:[uid, uid binôme]}] (ancien format par chauffeur converti)
    async planning(date) { return (db.planning[date] || []).map(r => r.chauffeurs ? r : { site: r.site, tour: r.tour, heure: r.heure, chauffeurs: [r.uid, r.binome].filter(Boolean) }).filter(r => r.site && r.site !== 'Repos'); },
    async setPlanning(date, rows, valide) { db.planning[date] = rows; if (valide) db.planValide[date] = true; save(); },
    async planValide(date) { return !!db.planValide[date]; },
    async vus(date) { db.vus = db.vus || {}; return db.vus[date] || {}; },
    async setVu(date, uid, sig, h) { db.vus = db.vus || {}; (db.vus[date] = db.vus[date] || {})[uid] = { sig, h }; save(); },
    async tarifs() { return db.tarifs; },
    async setTarif(k, v) { db.tarifs[k] = v; save(); },
    async reset() { db = blank(); save(); },
    // Import de la vraie configuration (salariés + tarifs), collée par le gérant. Repart d'une base vide.
    async importConfig(cfg) {
      const fresh = blank();
      fresh.users = cfg.users.map((u, i) => ({ id: 'r' + (i + 1), login: u[0], nom: u[1], role: u[2], focus: u[3] || undefined }));
      fresh.tarifs = cfg.tarifs || {};
      if (cfg.parc) fresh.parc = parcFrom(cfg.parc, fresh.users);
      db = fresh; save();
    },
    // Import des véhicules seuls : remplace la liste du parc, garde le reste.
    async importParc(parc) { db.parc = parcFrom(parc, db.users); save(); }
  };
})();
