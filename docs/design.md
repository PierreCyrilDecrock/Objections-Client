# Guide des objections (2026-12-25)

## Intention
Le jeu à choix multiples ne varie pas comme un vrai échange. Le guide le remplace comme écran principal : on cherche ce que le client a dit, on lit ce que ça veut dire, on voit quels types de réponses sont possibles.

## Choix
- 33 objections : 18 vendeurs, 15 acheteurs, rangées par sujet. Les 13 du jeu sont reprises, 20 sont nouvelles.
- Une fiche suit l'ordre du rendez-vous : vrai sens, première réponse, réponses selon la raison, à éviter, suite à proposer, effet pour l'autre partie, règle utile, notes personnelles.
- La recherche accepte les mots du client, sans accents, et propose les fiches les plus proches pour une phrase entière.
- Le jeu reste dans `jeu.html`, avec ses scores, tant que son sort n'est pas décidé.
- Approches écartées : améliorer le jeu (même limite), IA en direct (demande du réseau).

---

# Jeu d'entraînement aux objections - design validé (2026-12-25)

## Intention
Mandataire immobilier débutant. Prendre les bons réflexes face aux objections (creuser avant d'argumenter), pas réciter des répliques.

## Objectifs
- 100 % hors ligne sur iPhone une fois installé ; aucune dépendance externe.
- 13 objections (8 vendeurs, 5 acheteurs) x 3 raisons cachées x 4 caractères = 156 situations.
- Client à état : confiance, compréhension, patience. Une même réponse est bonne ou mauvaise selon le moment.
- 10 échanges au plus, on peut perdre.
- Débrief : meilleur moment, occasion manquée, raison cachée, meilleure formulation.
- Profil de réflexes au fil des parties, et tirage orienté vers le point faible.
- Option « réponds à voix haute » (chrono 20 s), désactivée au départ.

## Le caractère décide (règles du 2026-12-25)
Une recette unique, sans regarder le caractère, gagnait presque toujours. Désormais la mauvaise forme coûte cher et ne fait pas avancer.
- Pressé : une seule question, puis une réponse courte. Reformuler ou sortir un document l'agace.
- Bavard : résumer son problème avant de répondre, puis répondre simplement.
- Méfiant : montrer qu'on a compris avant de questionner, puis prouver.
- Analytique : des chiffres et des écrits, y compris pour le dernier doute.
- Imprévus (25 % des parties en Ouvert, 50 % en Réservé, 75 % en Coriace) : une deuxième objection, ou un client qui se referme et qu'il faut accueillir au lieu d'insister.
`npm test` joue la recette unique et échoue si elle redevient suffisante.

## Clients ratés et formulations
- Un client non convaincu revient trois parties plus tard, avec le même visage et la même raison, jusqu'à être convaincu. Jamais deux retours de suite, et « Rejouer ce client » ne compte pas comme une reconquête : on vient de lire la réponse.
- Les bonnes réponses ont plusieurs formulations. Le jeu choisit d'abord celles que le joueur n'a pas vues récemment.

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
