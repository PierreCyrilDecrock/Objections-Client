# Face au client

Guide des objections pour mandataire immobilier : 33 objections de vendeurs et d'acheteurs, avec ce qu'elles veulent vraiment dire, les raisons possibles, les types de réponses et les phrases à éviter. Fonctionne sans connexion une fois installé sur le téléphone. L'ancien jeu d'entraînement reste accessible depuis l'onglet Méthode.

## Travailler sur le projet

```sh
npm install
npm run dev          # application en local, sur le port 4173
npm test             # textes du guide et du jeu, moteur
npm run build        # version de production dans dist/
npm run test:ecran   # parcours dans un navigateur, après un build
```

## Où se trouve quoi

- `app/index.html` : le guide (liste, recherche, fiches, méthode). Notes gardées sur l'appareil, clé `face-au-client.notes.v1`.
- `app/guide.js` : les textes du guide. `plus` complète les 13 objections de `data.js`, `fiches` contient les 20 autres, puis la méthode.
- `app/data.js` : les textes du jeu, repris en partie par le guide. 13 objections, 3 raisons cachées chacune, 4 caractères, plusieurs formulations (`more`), réactions, explications du débrief.
- `app/engine.js` : le moteur, sans interface. `judge` donne l'effet de chaque réflexe selon le moment et le caractère, `options` choisit les quatre réponses, `LEVELS` règle la difficulté et la fréquence des imprévus, `review` et `comeback` font revenir les clients ratés.
- `app/jeu.html` : le jeu, ses dessins et les scores gardés sur l'appareil (clé `face-au-client.v1`).
- `app/sw.js` : le mode hors ligne. Un nouveau fichier de `app/` s'ajoute aussi à sa liste `FILES`.
- `build.mjs` : copie `app/` dans `dist/` et date le cache, pour que les téléphones reçoivent les mises à jour.
- `docs/design.md` : l'intention et les choix de départ.

## Mise en ligne

Dans les réglages du dépôt, Pages, choisir la source « GitHub Actions ». Chaque fusion dans `main` publie le site si les vérifications passent.
