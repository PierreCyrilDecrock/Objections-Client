# Face au client

Jeu d'entraînement aux objections pour mandataire immobilier. Un vendeur ou un acheteur parle, on choisit une réponse parmi quatre, sa confiance monte ou baisse, puis un débrief montre la raison cachée. Fonctionne sans connexion une fois installé sur le téléphone.

## Travailler sur le projet

```sh
npm install
npm run dev          # application en local, sur le port 4173
npm test             # textes, équilibre du jeu et moteur
npm run build        # version de production dans dist/
npm run test:ecran   # parcours dans un navigateur, après un build
```

## Où se trouve quoi

- `app/data.js` : tous les textes. 13 objections, 3 raisons cachées chacune, 4 caractères, plusieurs formulations (`more`), réactions, explications du débrief.
- `app/engine.js` : le moteur, sans interface. `judge` donne l'effet de chaque réflexe selon le moment et le caractère, `options` choisit les quatre réponses, `LEVELS` règle la difficulté et la fréquence des imprévus, `review` et `comeback` font revenir les clients ratés.
- `app/index.html` : les écrans, les dessins et les scores gardés sur l'appareil (clé `face-au-client.v1`).
- `app/sw.js` : le mode hors ligne. Un nouveau fichier de `app/` s'ajoute aussi à sa liste `FILES`.
- `build.mjs` : copie `app/` dans `dist/` et date le cache, pour que les téléphones reçoivent les mises à jour.
- `docs/design.md` : l'intention et les choix de départ.

## Mise en ligne

Dans les réglages du dépôt, Pages, choisir la source « GitHub Actions ». Chaque fusion dans `main` publie le site si les vérifications passent.
