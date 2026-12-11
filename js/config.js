// Mon Dream Team — configuration
// Aucune donnée personnelle ni aucun prix ici : ce fichier est public.
// Les noms des salariés et les tarifs se saisissent dans l'appli.

window.MDT_CONFIG = {
  modeTest: true, // true = données gardées sur ce téléphone uniquement (avant Supabase)

  sites: {
    'NAGA': ['Livreur 11', 'Livreur 12', 'Livreur 13', 'Livreur 14', 'Livreur 15', 'Livreur 16', 'Livreur 17', 'Livreur 18', 'Livreur 19'],
    'Garonor': ['Tournée 1', 'Tournée 2', 'Tournée 3', 'Tournée 4', 'Tournée 5', 'Tournée 6', 'GV', 'Navette Solvaria', 'Navette'],
    'Alfortville': ['Tournée 1', 'Tournée 2', 'Tournée 3', 'Tournée 4', 'Tournée 5', 'GV', 'Mono', 'Navette 1', 'Navette 2'],
    'Montpellier': ['Livreur 18', 'Livreur 19', 'Boulanger Montpellier']
  },
  // Sites facturés au forfait jour (sauf les tournées « Livreur », payées au client livré)
  forfaitSites: ['Garonor', 'Alfortville', 'Montpellier'],
  // Sites où l'on saisit le n° de quai et le n° de tournée dans le planning
  quaiSites: ['Garonor', 'Alfortville'],
  // Sites dont les tournées font un compte rendu (clients livrés)
  compteRenduSites: ['NAGA', 'Montpellier'],

  sousTraitants: ['Dream Team', 'Logistique Pro', 'BGS', 'Toutterrain', 'STP'],

  references: ['F164', 'F166'],
  heureCharniere: '05:00', // la charnière commence toujours à cette heure
  typesProblemes: ['Freins', 'Pneus', 'Éclairage', 'Hayon', 'Moteur', 'Carrosserie', 'Climatisation', 'Autre'],

  // Parc : noms provisoires, à remplacer par les immatriculations dans l'appli (rubrique Parc)
  parc: [
    ['Tracteur', 9], ['Semi tautliner', 8], ['Semi fourgon', 2], ['Porteur 19 t', 2],
    ['Porteur 14 t', 1], ['Porteur 12 t', 2], ['VL 20 m³', 18], ['VL Expert', 2]
  ],

  // Comptes de test (fictifs). Les vrais comptes seront créés dans Supabase.
  comptesTest: (() => {
    const c = [
      { login: 'nizar', nom: 'Nizar', role: 'gerant', focus: 'salaries' },
      { login: 'issam', nom: 'Issam', role: 'gerant', focus: 'parc' },
      { login: 'mecanicien', nom: 'Mécanicien', role: 'atelier' }
    ];
    for (let i = 1; i <= 16; i++) c.push({ login: 'chauffeur' + i, nom: 'Chauffeur ' + i, role: 'chauffeur' });
    for (let i = 1; i <= 10; i++) c.push({ login: 'preparateur' + i, nom: 'Préparateur ' + i, role: 'preparateur' });
    return c.map((x, i) => ({ id: 'u' + (i + 1), ...x }));
  })()
};
