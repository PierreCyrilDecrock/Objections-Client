# Face au client

Guide des objections immobilières, en français, pour iPhone, 100 % hors ligne. L'ancien jeu d'entraînement est dans l'historique git (commit `6c56651`). Lire `README.md` pour l'organisation et `docs/design.md` pour l'intention.

## À respecter

- On entraîne des réflexes, pas des répliques. Une même réponse peut être bonne ou mauvaise selon le moment et le caractère du client.
- Aucune ressource externe ni appel réseau. JavaScript simple, sans framework.
- Le joueur est tutoyé, le client est vouvoyé. Dans les textes, « le client » est au masculin générique ; les phrases du joueur restent neutres en genre.
- Pas de conseil malhonnête présenté comme bon : ni promesse de prix, ni fausse urgence, ni confidence sur le vendeur.
- Garder la clé `face-au-client.notes.v1` (notes du guide) et la lecture des anciennes notes. Ne pas effacer `face-au-client.v1` (scores de l'ancien jeu). Le domaine GitHub Pages est partagé avec d'autres applications : ne jamais vider tout le stockage ni tous les caches.
- Une règle de droit ou un chiffre du guide (`savoir`) se vérifie à la source avant d'être écrit.

## Ajouter une objection

Ajouter une fiche dans `fiches` de `app/guide.js` avec les mêmes champs que les autres et trois raisons, puis adapter le nombre vérifié dans `test/guide.test.cjs` et `test/guide.ecran.mjs`.
