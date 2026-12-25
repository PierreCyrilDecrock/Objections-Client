# Face au client

Jeu d'entraînement aux objections immobilières, en français, pour iPhone, 100 % hors ligne. Lire `README.md` pour l'organisation et `docs/design.md` pour l'intention.

## À respecter

- On entraîne des réflexes, pas des répliques. Une même réponse peut être bonne ou mauvaise selon le moment et le caractère du client.
- Aucune ressource externe ni appel réseau. JavaScript simple, sans framework.
- Le joueur est tutoyé, le client est vouvoyé. Dans les textes, `(e)` s'accorde avec le client ; les phrases du joueur restent neutres en genre.
- Une bonne réponse ne doit pas se repérer à sa longueur : `npm test` le vérifie.
- Pas de conseil malhonnête présenté comme bon : ni promesse de prix, ni fausse urgence, ni confidence sur le vendeur.
- Garder la clé `face-au-client.v1` et la lecture des anciens scores. Le domaine GitHub Pages est partagé avec d'autres applications : ne jamais vider tout le stockage ni tous les caches.

## Ajouter une objection

Compléter `app/data.js` avec les mêmes champs que les autres et trois raisons, ses autres formulations dans `more`, puis adapter les nombres vérifiés dans `test/moteur.test.cjs` et affichés sur l'accueil.
