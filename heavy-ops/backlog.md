# Backlog heavy-ops

## Contexte du projet

Le projet représente un outil interne avec login, dashboard, table volumineuse, analytics et paramètres.

## Contexte d'analyse

Diagnostic écoconception réalisé avec Lighthouse, GreenIt-Analysis et EcoIndex le 11/06/2026.

**Resultats clés :**
- Page d'accueil : Note A (EcoIndex 93.65) - 13 Ko, 21 requêtes, 21 éléments DOM
- Vue dashboard : Note C (EcoIndex 69.73) - 2013 Ko, 22 requêtes, 366 éléments DOM
- Performance Lighthouse : 60/100 sur les deux pages (FCP ~5.8s, LCP ~10.1s)
- JS transféré : 1,66 MB dont 834 KB de code inutilise (50 %)
- Polling réseau : 4 appels API synchronises toutes les 5 secondes (48 req/min)

**Mauvaises pratiques identifiées :**
- Polling agressif sans lien avec l'interaction utilisateur
- Chargement intégral des données pour toutes les pages
- Bundle React en mode dévelopment (react-dom.development.js ~900 KB)
- Absence totale de cache HTTP (Cache-Control: no-store sur toutes les routes backend)
- Pas de pagination sur les données volumineuses (366+ enregistrements dans le DOM)
- Logs console backend actifs en continu


## User story 1 - Remplacer le polling par un rafraichissement à la demande

- Contexte: En tant qu'**utilisateur dashboard**, je veux **cliquer sur un bouton pour rafraichir les données** plutôt que de subir un polling automatique toutes les 5 secondes, afin de **réduire le trafic réseau et la consommation énergétique côté serveur et client**.
- Objectif: réduire le nombre de requêtes API d'au moins 90 % (de ~48 req/min a moins de 5 req/min)
- Bonne pratique d éco-conception ciblée: **Limiter les requêtes réseau** - déclenchement manuel (bouton de rafraichissement)
- KPI associé: Nombre de requêtes API par minute mesuré avec l'onglet réseau des DevTools (cible : < 5 req/min)
- Repo ou écran concerné: Frontend `OpsApp.tsx` (fonction `loadAll` et `setInterval` ligne 653) + Backend (toutes les routes /api/*)
- Critère de réussite: Aucun appel API automatique périodique ; un bouton "Rafraichir" visible dans l'interface déclenche `loadAll()` à la demande ; le `setInterval(loadAll, 5000)` est supprimé
- Niveau de priorité: **Haute**

## User story 2 - Charger les données par page (lazy loading)

- Contexte: En tant qu'**utilisateur dashboard**, je veux **que seules les données necessaires a la page active soient chargées** (et non les 4 endpoints simultanement au montage), afin de **réduire le volume de données transférées et travailler sur une application réactive**.
- Objectif: réduire le volume de données transféré au chargement initial de 70 % (passer de ~2 013 Ko a < 600 Ko sur la vue dashboard)
- Bonne pratique d éco-conception ciblée: **Chargement a la demande de type lazy loading** - ne charger que les données utiles a la page active
- KPI associé: Taille de la page (Ko) mesurée par GreenIt-Analysis (cible : < 600 Ko sur la vue dashboard)
- Repo ou écran concerné: Frontend `OpsApp.tsx` (useEffect centralisé ligne 633-655, tous les composants de page)
- Critère de réussite: Le composant `DashboardPage` ne charge que `/api/dashboard`, `TablePage` ne charge que `/api/records`, `AnalyticsPage` ne charge que `/api/analytics` ; le chargement est déclenché par la navigation et non par le montage initial de `OpsApp`
- Niveau de priorité: **Haute**

## User story 3 - Paginer les données côté backend

- Contexte: En tant qu'**opérateur dashboard**, je veux **que la file active soit paginée** (20 enregistrements par page plutôt que les 366+), afin de **réduire la taille du DOM, la mémoire consommée et le temps de rendu**.
- Objectif: réduire la taille du DOM sur la vue dashboard mesurée par GreenIt de 366 a < 100 éléments
- Bonne pratique d'éco-conception ciblée: **Pagination des données volumineuses** - ne charger et afficher que les données visibles
- KPI associé: Taille du DOM mesurée par GreenIt-Analysis (cible : < 100 éléments)
- Repo ou écran concerné: Backend `src/index.ts` (route `/api/records`) + Frontend `OpsApp.tsx` (composant `TablePage`)
- Critère de réussite: L'API `/api/records` accepte les paramètres `?page=1&limit=20` ; le composant `TablePage` n'affiche que 20 lignes maximum avec une navigation paginée (précédent/suivant) ; le nombre total d'éléments DOM sur la page Table ne depasse pas 100
- Niveau de priorité: **Haute**

## User story 4 - Simplifier le CSS et passer en mobile first

- Contexte: En tant qu'**équipe front-end**, je veux **refondre le CSS en adoptant une approche mobile first et en supprimant les déclarations inutilisées**, afin de **réduire le poids des feuilles de style et la consommation mémoire du rendu navigateur sur tous les terminaux**.
- Objectif: réduire la taille du fichier CSS d'au moins 30 % (de ~12 Ko a < 8 Ko) et supprimer le bloc `@media (max-width: 1180px)` au profit de breakpoints progressifs (mobile → tablette → desktop)
- Bonne pratique d'éco-conception ciblée: **CSS optimisé et adaptatif** - conception mobile first, suppression des déclarations orphelines, polices inutiles retirées
- KPI associé: Taille du fichier CSS (Ko) mesurée dans le panneau réseau des DevTools (cible : < 8 Ko) et nombre de déclarations CSS inutilisées mesuré par l'audit Lighthouse "Unused CSS Rules" (cible : 0)
- Repo ou écran concerné: Frontend `ops.css` (intégralité du fichier - toutes les pages)
- Critère de réussite:
  - La police `'IBM Plex Sans'` est supprimée de la déclaration `font-family` (police inutile dans un dashboard métier) ; seule `'Trebuchet MS', sans-serif` est conservée
  - Le point de rupture unique `@media (max-width: 1180px)` est remplacé par des breakpoints mobile first : `min-width: 480px` (petits écrans), `min-width: 768px` (tablette), `min-width: 1024px` (desktop)
  - Les grilles complexes (`grid-template-columns: repeat(N, 1fr)`) passent en `1fr` par defaut (mobile) et s'etendent progressivement via les media queries ascendantes
  - Aucune regle CSS inutilisée ou redondante ne subsiste ; les sélecteurs orphelins sont retirés
  - Aucune regression visuelle sur les 4 écrans du dashboard (accueil, table, analytics, paramètres)
  - Le thème sombre (`--ops-bg`, `--ops-surface`, etc.) reste intact
- Niveau de priorité: **Haute**

## User story 5 - Minifier et optimiser le bundle JS pour la production

- Contexte: En tant qu'**équipe front-end**, je veux **configurer le build pour utiliser les versions de production des dépendances React** (react-dom.production.min.js au lieu de react-dom.development.js), afin de **réduire la taille du bundle JS de ~900 KB a ~130 KB et améliorer le temps de chargement**.
- Objectif: réduire le poids du bundle JS transféré de 1,66 MB a < 500 KB (cible Lighthouse : score "Unused JavaScript" passe a 1)
- Bonne pratique d'éco-conception ciblée: **Minification et tree-shaking du code JavaScript** - supprimer le code de debug et les modules inutilisés
- KPI associé: Poids total des ressources JS transférées mesuré par Lighthouse (cible : < 500 KB)
- Repo ou écran concerné: Configuration `vite.config.ts`, variables d'environnement `NODE_ENV=production`, import des dépendances npm
- Critère de réussite: L'audit Lighthouse "Unminified JavaScript" est réussi (score 1) ; l'audit "Unused JavaScript" ne signale que < 50 KB de code inutilise ; le bundle ne contient plus les fichiers `*.development.js` de React
- Niveau de priorité: **Moyenne**

## User story 6 - Mettre en place un cache applicatif et supprimer les logs de debug

- Contexte: En tant qu'**équipe backend**, je veux **activer un cache HTTP approprié sur les données quasi-statiques et supprimer les logs console en environnement de production**, afin de **réduire la charge serveur inutile et le traitement côté client**.
- Objectif: Atteindre le score maximum de 100/100 pour la catégorie Best Practices Lighthouse et réduire le coût serveur
- Bonne pratique d éco-conception ciblée: **Mise en cache des ressources** + **nettoyage des logs de debug**
- KPI associé: Score "Best Practices" de Lighthouse (cible : 100/100)
- Repo ou écran concerné: Backend `src/index.ts` (middleware Cache-Control ligne 23, log console ligne 18)
- Critère de réussite: Les données quasi-statiques (records, settings) sont servies avec `Cache-Control: public, max-age=60` ; les assets statiques avec `Cache-Control: public, max-age=31536000, immutable` ; le middleware de log de requête est désactive lorsque `NODE_ENV=production`
- Niveau de priorité: **Moyenne**
