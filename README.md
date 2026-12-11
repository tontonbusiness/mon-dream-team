# Mon Dream Team

Application interne de Dream Team Transport et Services : pointage, planning, compte rendu de tournée, plein cuve, signalement véhicule, atelier, chiffre d'affaires et (bientôt) bulletins.

**Base sécurisée** : les données sont dans une base Supabase hébergée à Paris. Chaque salarié se connecte avec son prénom et son code personnel ; les règles d'accès sont dans la base (un chauffeur ne voit que ses propres données). Aucune donnée personnelle ni aucun prix n'est stocké dans ce dépôt public : `js/config.js` ne contient que l'adresse de la base et sa clé publique.
