# Backlog heavy-ops - version 2 (bilan au 15/12/2026)

> Ce document **complète** [`backlog.md`](backlog.md), il ne le remplace pas. `backlog.md` reste le **point de départ**, tel qu'il a été écrit (créé au commit `7eefe6f`, dernière version au commit `4054999`). Ici on garde la trace de ce qui était prévu, de ce qui a été réalisé, de ce qui a été mesuré, et de ce qui a dû être corrigé dans les hypothèses de départ. Les erreurs de la v1 ne sont pas effacées : elles sont listées dans la section « Corrections par rapport à la v1 ».

## Historique des versions

| Version | Fichier | Contenu |
|---|---|---|
| v1 | `backlog.md` | Backlog initial issu de l'audit (Lighthouse, GreenIt-Analysis, EcoIndex), 6 user stories |
| v2 | `backlog_V2.md` | Statut de chaque US, mesures avant/après, critères atteints ou non, corrections des hypothèses de départ |

## Synthèse

| US | Titre | Statut | Commit(s) | Résultat principal |
|---|---|---|---|---|
| 1 | Rafraîchissement à la demande | ✅ Réalisée | `9274644` | `setInterval` supprimé, bouton « Actualiser les données » |
| 2 | Chargement des données par page | ✅ Réalisée | `c1406e1` | Données chargées à l'arrivée : 156,2 Ko → 8,5 Ko (−94,6 %) |
| 3 | Pagination côté backend | ⚠️ Réalisée, cible DOM non atteinte | `2de2aaa` | Page Table : 153,7 Ko → 24,6 Ko (−84 %) ; DOM 274 → 298 éléments |
| 4 | CSS mobile first | ⚠️ Réalisée, cible de poids non atteinte | `3453d7b` (+ `1030cbc` pour la police) | Mobile first en place, CSS −5,9 % (et non −30 %) |
| 5 | Bundle JS de production | ⚠️ Atteinte sans modifier le code, sauf un objectif | `scripts/prod.mjs`, README | JS transféré 1 708 Ko (serveur de dev) → 58,4 Ko (build) ; score « Unused JavaScript » reste à 0 |
| 6 | Cache HTTP et logs | ✅ Réalisée (le 100/100 vient du favicon) | `cb0f72b`, `8a0837a` | Cache 60 s sur records et settings, logs coupés en production, Best Practices 96 → 100 |

**Travaux hors user stories** : suppression des images inutilisées (`7631449`), retrait des références au dossier `assets/` (`8a0837a`), correction de `scripts/analyze.mjs` qui plantait sans le dossier `assets/`, script `npm run prod`, section production du README.

## Vue d'ensemble des mesures

| Indicateur | Point de départ | Après | Remarque |
|---|---|---|---|
| Requêtes API à l'arrivée sur le dashboard | 4, répétées toutes les 5 s (48 req/min) | 1, sans répétition automatique | US 1 et US 2 |
| Données JSON chargées à l'arrivée (dashboard) | 156,2 Ko | 8,5 Ko | US 2 |
| Données JSON de la page Table | 156,2 Ko | 24,6 Ko (−84,3 %) | US 2 (156,2 → 153,7 Ko) puis US 3 (→ 24,6 Ko) |
| Éléments DOM, vue générale | 365 | 365 | inchangé |
| Éléments DOM, page Table | 274 (18 lignes) | 298 (20 lignes) | US 3, cible ≤ 100 non atteinte |
| CSS source | 10 061 o | 9 471 o | US 4 |
| CSS du build | 7,45 Ko | 7,29 Ko | US 4 |
| Score Lighthouse Best Practices | 96 | 100 | US 6, dû au favicon |
| JS transféré, dashboard | 1 708 Ko (serveur de dev) | 58,4 Ko (build de production) | US 5, changement d'environnement, pas de code |
| Poids total de la page, dashboard | 1 718 Ko (serveur de dev) | 70,3 Ko (build de production) | idem |
| LCP, dashboard (mobile émulé) | 10,2 s (serveur de dev) | 1,4 s (build de production) | idem |
| Score Lighthouse Performance | 70 à 73 (serveur de dev) | 100 (build de production) | idem |

### Méthode de mesure

- **Données JSON** : taille des réponses de l'API (curl et Playwright).
- **Lighthouse 13.8.0**, mobile émulé (configuration par défaut), 3 passages par cas, cache du navigateur vidé avant chaque passage, session ouverte (vue dashboard). « Serveur de dev » = `vite` ; « production » = `vite build` + `vite preview` avec le backend en `NODE_ENV=production`. Une première série de mesures avec le cache du navigateur non vidé a été écartée (poids faussés).
- **Captures d'écran** : Playwright (Chrome), 5 écrans × 7 largeurs, comparaison pixel par pixel avant/après.
- **Non relancés** : GreenIt-Analysis et EcoIndex. Les chiffres EcoIndex de la v1 (2 013 Ko, 366 éléments DOM) n'ont donc pas été remesurés avec ces outils.
- Aucune mesure d'énergie ou de CPU serveur n'a été faite : les gains annoncés sont des gains de données transférées et de rendu.

## Corrections par rapport à la v1

| # | Ce que disait la v1 | Ce que les mesures ont montré | Conséquence |
|---|---|---|---|
| 1 | Contexte d'analyse : « JS transféré 1,66 MB dont 834 KB inutilisés », « Bundle React en mode développement (~900 KB) », LCP ~10,1 s, Performance 60/100, 2 013 Ko | Ces chiffres ont été pris sur le **serveur de développement** (`npm run dev`, c'est ce que décrivaient le README et `scripts/lighthouse.mjs`). Sur le build de production : 58,4 Ko de JS, 24,9 Ko inutilisés, LCP 1,4 s, Performance 100. Une remesure sur le serveur de dev redonne 1 708 Ko, 727 Ko inutilisés, LCP 10,2 s (la méthode est donc cohérente avec la v1). | La « baseline » de la v1 décrit un environnement de développement, pas ce qu'un utilisateur télécharge en production. |
| 2 | US 2 : périmètre limité au frontend (`OpsApp.tsx`) | La vue générale, la sidebar et l'analyse affichaient des agrégats calculés dans le navigateur à partir des 180 dossiers (`/api/records`, 145 Ko). Sans changer cela, chaque page aurait encore téléchargé ces 145 Ko. | Le calcul des agrégats a été déplacé dans le backend (`/api/dashboard` et `/api/analytics`). Écart de périmètre assumé. |
| 3 | US 2 : cible « < 600 Ko » sur la vue dashboard | La US 2 retire environ 148 Ko de données, soit ~7 % des 2 013 Ko mesurés en dev. La cible « < 600 Ko » est en fait atteinte par le passage au build de production (70,3 Ko mesurés par Lighthouse), pas par la US 2 seule. | À ne pas attribuer à la US 2. À confirmer avec GreenIt. |
| 4 | US 3 : DOM ≤ 100 sur la page Table (et 366 → < 100 sur le dashboard) | Une ligne de dossier fait environ 12 éléments, plus la sidebar et le panneau de détail : le DOM de la Table passe de 274 à 298. Le chiffre de 366 concerne la vue générale (365 mesurés), que la pagination ne touche pas. | Cible non atteignable par la seule pagination. À reformuler (voir « Reste à faire »). |
| 5 | US 4 : CSS « ~12 Ko → < 8 Ko » (−30 %) | Le CSS faisait en réalité 10 061 octets en source et 7,45 Ko dans le build, donc déjà sous 8 Ko. | Le gain possible était faible ; mesuré : −5,9 %. |
| 6 | US 4 : breakpoints 480, 768 et 1024 px | À 1024 px, avec la barre latérale de 280 px, le contenu ne fait que 672 px : les grilles denses débordent ou s'écrasent. | Un 4e palier à 1200 px a été ajouté (hors liste de la v1). |
| 7 | US 5 : « configurer le build pour utiliser les versions de production de React » | `vite build` utilise déjà React en production par défaut : le build ne contient aucun fichier de développement. | Aucune modification de code nécessaire. Le travail réel est de mesurer et lancer la version de production (`npm run prod`). |
| 8 | US 6 : le score Best Practices 100/100 est présenté comme lié au cache et aux logs | Le seul audit en échec (score 96) était `errors-in-console`, causé par `favicon.ico` en 404, présent dans les deux rapports initiaux. Le cache et les logs ne changent pas ce score. | Une ligne ajoutée dans `index.html` (`<link rel="icon" href="data:,">`). |
| 9 | US 6 : « assets statiques en `max-age=31536000, immutable` » | La règle a été posée, puis supprimée avec la route `/assets` quand le dossier d'images inutilisées a été supprimé. Le build Vite n'est pas servi par le backend. | Critère sans objet dans l'état actuel du projet. |
| 10 | Références de lignes de code (`OpsApp.tsx` lignes 633-655 et 653, `index.ts` lignes 18 et 23) | Le code a changé depuis. | Références obsolètes, conservées telles quelles dans `backlog.md`. |

## Détail par user story

### User story 1 - Remplacer le polling par un rafraîchissement à la demande

**Prévu (v1)**
- Objectif : réduire le nombre de requêtes API d'au moins 90 % (de ~48 req/min à moins de 5 req/min)
- KPI : nombre de requêtes API par minute mesuré avec l'onglet réseau des DevTools (cible : < 5 req/min)
- Critère : aucun appel API automatique périodique ; un bouton « Rafraichir » visible déclenche `loadAll()` à la demande ; le `setInterval(loadAll, 5000)` est supprimé

**Réalisé** : commit `9274644`. Un bouton « Actualiser les données » dans la barre latérale recharge les données à la demande. Depuis les US 2 et 6, il recharge seulement la sidebar et la page affichée, et contourne le cache HTTP (`cache: 'reload'`).

| Critère | État |
|---|---|
| Aucun appel API automatique périodique | ✅ aucun `setInterval` dans le code |
| Bouton visible qui déclenche le rechargement | ✅ |
| KPI < 5 req/min | ⚠️ non remesuré avec les DevTools |

### User story 2 - Charger les données par page (lazy loading)

**Prévu (v1)**
- Objectif : réduire le volume de données transféré au chargement initial de 70 % (de ~2 013 Ko à < 600 Ko sur la vue dashboard)
- KPI : taille de la page (Ko) mesurée par GreenIt-Analysis (cible : < 600 Ko)
- Critère : `DashboardPage` ne charge que `/api/dashboard`, `TablePage` que `/api/records`, `AnalyticsPage` que `/api/analytics` ; le chargement est déclenché par la navigation et non par le montage initial de `OpsApp`

**Réalisé** : commit `c1406e1`. Chaque route charge sa propre donnée à la navigation (`useFetchJson` et `RemotePage`). Les agrégats sont calculés par le backend (écart de périmètre, voir correction n° 2). Bug rencontré et corrigé au test : le routeur réutilisait l'instance de `RemotePage` d'une route à l'autre et affichait les données de la page précédente.

| Page | Avant | Après |
|---|---|---|
| Vue générale (arrivée) | 156,2 Ko | 8,5 Ko (−94,6 %) |
| Analyse | 156,2 Ko | 21,3 Ko (−86 %) |
| Réglages | 156,2 Ko | 8,6 Ko (−94,5 %) |
| File active (Table) | 156,2 Ko | 153,7 Ko (−1,6 %, relève de la US 3) |

| Critère | État |
|---|---|
| Chaque page ne charge que son endpoint | ✅ (le `/api/dashboard` de l'enveloppe, nécessaire à la sidebar, est chargé une fois) |
| Chargement déclenché par la navigation | ✅ |
| KPI < 600 Ko (GreenIt) | ⚠️ non mesuré avec GreenIt ; 70,3 Ko mesurés par Lighthouse en production (voir correction n° 3) |

### User story 3 - Paginer les données côté backend

**Prévu (v1)**
- Objectif : réduire la taille du DOM sur la vue dashboard mesurée par GreenIt de 366 à < 100 éléments
- KPI : taille du DOM mesurée par GreenIt-Analysis (cible : < 100 éléments)
- Critère : `/api/records` accepte `?page=1&limit=20` ; `TablePage` n'affiche que 20 lignes maximum avec navigation précédent/suivant ; le nombre total d'éléments DOM sur la page Table ne dépasse pas 100

**Réalisé** : commit `2de2aaa`. `/api/records?page=&limit=` renvoie `{ items, total, page, limit }` (20 par défaut, 100 maximum). La Table affiche 20 dossiers avec « Précédent / Suivant » et des numéros de dossier continus entre les pages.

| Critère | État |
|---|---|
| API paginée `?page=1&limit=20` | ✅ |
| 20 lignes maximum, navigation précédent/suivant | ✅ |
| DOM de la page Table ≤ 100 | ❌ 298 mesurés (274 avant, avec 18 lignes) |
| Données de la Table | ✅ 153,7 Ko → 24,6 Ko (page de 16,1 Ko) |

### User story 4 - Simplifier le CSS et passer en mobile first

**Prévu (v1)**
- Objectif : réduire la taille du fichier CSS d'au moins 30 % (de ~12 Ko à < 8 Ko) et supprimer le bloc `@media (max-width: 1180px)` au profit de breakpoints progressifs
- KPI : taille du fichier CSS (cible : < 8 Ko) et nombre de déclarations CSS inutilisées par l'audit Lighthouse « Unused CSS Rules » (cible : 0)

**Réalisé** : commit `3453d7b`, et `1030cbc` pour la police. Le CSS est écrit mobile first (une colonne par défaut) avec des `min-width` à 480, 768, 1024 et 1200 px. Quatre variables CSS inutilisées et quatre règles redondantes sont retirées. La mise en page reste en CSS Grid (un essai en flexbox a été fait puis abandonné : plus lourd, +4 % par rapport à l'origine).

| Critère | État |
|---|---|
| `IBM Plex Sans` supprimée, seule `Trebuchet MS, sans-serif` conservée | ✅ (commit `1030cbc`) |
| Breakpoints mobile first 480 / 768 / 1024 | ✅ (+ 1200 px, voir correction n° 6) |
| Grilles en `1fr` par défaut, étendues par media queries ascendantes | ✅ |
| Aucune règle inutile ou redondante, aucun sélecteur orphelin | ✅ les 61 classes du CSS sont utilisées |
| Aucune régression visuelle sur les écrans | ✅ 15 captures identiques à 375, 1280 et 1440 px ; les largeurs intermédiaires changent volontairement |
| Thème sombre intact | ✅ |
| Taille du CSS −30 % / < 8 Ko | ❌ −5,9 % en source (10 061 → 9 471 o) ; build 7,45 → 7,29 Ko (déjà sous 8 Ko avant) |
| « Unused CSS Rules » = 0 | ⚠️ non mesuré |

### User story 5 - Minifier et optimiser le bundle JS pour la production

**Prévu (v1)**
- Objectif : réduire le poids du bundle JS transféré de 1,66 MB à < 500 KB (cible Lighthouse : score « Unused JavaScript » à 1)
- KPI : poids total des ressources JS transférées mesuré par Lighthouse (cible : < 500 KB)
- Critère : « Unminified JavaScript » réussi (score 1) ; « Unused JavaScript » ne signale que < 50 KB ; plus de fichiers `*.development.js`

**Réalisé** : aucune modification du build, qui était déjà conforme. Ajout de `npm run prod` (`scripts/prod.mjs` : build, backend en `NODE_ENV=production`, frontend compilé) et d'une section « production » dans le README, qui recommande de mesurer sur ce mode plutôt que sur `npm run dev`. `scripts/analyze.mjs` n'échoue plus quand le dossier `assets/` n'existe pas.

| Mesure Lighthouse (3 passages, cache vidé) | Serveur de dev | Build de production |
|---|---|---|
| JS transféré | 1 708 Ko (13 fichiers) | 58,4 Ko (1 fichier) |
| « Unminified JavaScript » | score 0 (769 Ko à gagner) | score 1 |
| « Unused JavaScript » | score 0, 727 Ko | score 0, 24,9 Ko |
| React en mode développement | présent | absent |

| Critère | État |
|---|---|
| JS transféré < 500 Ko | ✅ 58,4 Ko (183 Ko sans compression) |
| « Unminified JavaScript » = 1 | ✅ |
| « Unused JavaScript » < 50 Ko | ✅ 24,9 Ko |
| Aucun `*.development.js` | ✅ |
| Objectif : score « Unused JavaScript » à 1 | ❌ le score reste à 0 (24,9 Ko signalés) |

La découpe du code par page (`React.lazy`) n'a pas été faite : elle ne se justifie pas pour 24,9 Ko.

### User story 6 - Mettre en place un cache applicatif et supprimer les logs de debug

**Prévu (v1)**
- Objectif : atteindre 100/100 en Best Practices Lighthouse et réduire le coût serveur
- KPI : score « Best Practices » de Lighthouse (cible : 100/100)
- Critère : `records` et `settings` en `Cache-Control: public, max-age=60` ; assets statiques en `max-age=31536000, immutable` ; log de requête désactivé quand `NODE_ENV=production`

**Réalisé** : commits `cb0f72b` et `8a0837a`. `records` et `settings` en `public, max-age=60` (`dashboard`, `analytics` et la session restent en `no-store`). Log de chaque requête désactivé en production. Le bouton « Actualiser » contourne le cache pour ne pas devenir inopérant. Favicon vide ajouté dans `index.html`.

| Critère | État |
|---|---|
| `records` et `settings` en `public, max-age=60` | ✅ vérifié ; revenir sur une page dans la minute ne fait aucune requête |
| Assets statiques en `immutable` | ➖ sans objet (route `/assets` supprimée, voir correction n° 9) |
| Log de requête désactivé si `NODE_ENV=production` | ✅ vérifié (0 ligne de log via `npm run prod`) |
| Best Practices 100/100 | ✅ 96 → 100, grâce au favicon (voir correction n° 8) |

## Reste à faire et points ouverts

- **Cible DOM de la US 3** : à reformuler (par exemple « ≤ 20 lignes rendues ») ou à traiter en allégeant le balisage des lignes, de la sidebar et du détail.
- **Remesurer avec GreenIt-Analysis et EcoIndex** sur la version de production, pour confirmer les gains annoncés (poids de page, DOM).
- **`scripts/lighthouse.mjs`** indique encore de mesurer sur `npm run dev` (http://localhost:5173) : à mettre à jour vers `npm run prod`.
- **`cartographie_projet.md` et le support de présentation** : à aligner sur les chiffres de ce document.
- **`/api/analytics`** n'est pas mis en cache : candidat, comme `records` et `settings`.
- **Feuille de style d'impression** : l'évaluation GreenIT-Analysis de la page d'accueil montre une croix sur la bonne pratique « Fournir une feuille de style print ». Le frontend n'a aucun `@media print`, donc le constat est exact. Correction envisagée : un bloc `@media print` d'une quinzaine de lignes dans `ops.css` (masquer la barre latérale, la pagination et les boutons, passer en fond blanc et texte noir). Impact réel faible pour un tableau de bord interne rarement imprimé ; non réalisé.
- **Défauts déjà présents, non corrigés** : dans les lignes d'équipe, le nom et « 45 dossiers actifs » sont collés ; débordement de 3 px de la page Table à 320 px de large.
