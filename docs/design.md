# Jeu d'entraînement aux objections - design validé (2026-12-25)

## Intention
Mandataire immobilier débutant. Prendre les bons réflexes face aux objections (creuser avant d'argumenter), pas réciter des répliques.

## Objectifs
- 100 % hors ligne sur iPhone une fois installé ; aucune dépendance externe.
- 13 objections (8 vendeurs, 5 acheteurs) x 3 raisons cachées x 4 caractères = 156 situations.
- Client à état : confiance, compréhension, patience. Une même réponse est bonne ou mauvaise selon le moment.
- Environ 8 échanges, on peut perdre.
- Débrief : meilleur moment, occasion manquée, raison cachée, meilleure formulation.
- Profil de réflexes au fil des parties, et tirage orienté vers le point faible.
- Option « réponds à voix haute » (chrono 20 s), désactivée au départ.

## Hors périmètre
IA en direct, compte utilisateur, synchronisation, saisie libre.

## Échec même si ça marche techniquement
- Toujours la même bonne réponse (« creuser » en boucle doit échouer).
- La bonne réponse reconnaissable à sa longueur ou à sa position.
- Conseils illégaux ou malhonnêtes (promesse de prix, pression, démarchage sans accord).

## Approches
1. Choix multiples scriptés : simple, mais on mémorise le script.
2. Moteur à état + réflexes (retenu) : réactions selon le moment, grande combinatoire.
3. IA en direct : réponse libre, mais demande du réseau. Écartée par l'utilisateur.

## Laissé au constructeur
Visuel, équilibrage, textes, technique (un seul HTML + manifest + service worker).
