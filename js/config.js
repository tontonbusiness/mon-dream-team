// Mon Dream Team — configuration
// Aucune donnée personnelle ni aucun prix ici : ce fichier est public.
// Les noms des salariés et les tarifs se saisissent dans l'appli.

window.MDT_CONFIG = {
  modeTest: false, // false = base sécurisée Supabase (serveur à Paris)
  // Adresse de la base et clé publique (faite pour être dans le code : les règles d'accès sont dans la base)
  supabaseUrl: 'https://iwjcqyohwdnjlkcuvrkk.supabase.co',
  supabaseKey: 'sb_publishable_zLbBv9vUr5n5J2E2NRkQTg_oIToNhY8',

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
  ]
};
