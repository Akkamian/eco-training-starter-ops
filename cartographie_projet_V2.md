# Cartographie du projet - version 2 (point d'étape au 15/12/2026)

> Ce document **complète** [cartographie_projet.md](./cartographie_projet.md) (v1) et la roadmap de la page 7 du support de présentation ([slides/ReWind.pdf](./slides/ReWind.pdf)). Ces documents ne sont pas modifiés : ils restent le point de départ. Ici on garde la trace de ce qui a été prévu, de ce qui est réalisé, et de ce qui change dans la suite du plan.

**Hypothèse de calendrier** : M1 = novembre 2026 (la roadmap a été présentée le 06/11/2026), donc M2 = décembre, M3 = janvier, M4 = février, M5 = mars, M6 = avril 2027. Au 15/12/2026, on est donc **en fin de M2**.

Documents sources : [heavy-ops/backlog.md](./heavy-ops/backlog.md) (v1) et [heavy-ops/backlog_V2.md](./heavy-ops/backlog_V2.md) (bilan des US), [audit_initial.md](./audit_initial.md) et [audit_final.md](./audit_final.md) (mesures).

## Synthèse

- Les **6 user stories** du backlog sont implémentées au bout de 6 semaines environ, alors que la roadmap v1 les étalait sur 6 mois (US1 en M1, US3 en M2, US2 et US6 en M4, US4 en M4-M5, US5 en M6).
- La capacité libérée est réaffectée aux constats que les mesures ont fait apparaître : le DOM du cockpit (366 éléments, inchangé), la compression et le cache des ressources, la mesure du CPU, seulement ébauchée (relevé manuel au repos), et un budget éco automatisé en intégration continue (Lighthouse CI).
- Ce qui n'a pas été commencé se trouve surtout dans les couloirs **UI / UX** (contraste, parcours simplifié) et **Pilotage et contenu** (rétro, vidéo, soutenance).

## Vue d'ensemble

**La roadmap de la page 7 de la présentation montrant ce qui a été réalisé au 15/12/2026** (mêmes mois et mêmes libellés que la version présentée, seuls les statuts sont ajoutés) :

![Roadmap de la page 7, mise à jour](./resources/cartographie_projet_V2_p7.png)

La roadmap v2, re-priorisée, figure en [partie 3](#3-roadmap-v2).

Légende des images : ✔ réalisé (terminé) · ◐ partiel (réalisé mais cible non atteinte, ou mesure incomplète) · ▶ en cours · ○ à faire. Les étiquettes « avancé », « décalé », « nouveau » et « conditionnel » signalent un écart avec la v1.

Légende des tableaux ci-dessous : ✅ réalisé · ⚠️ partiel · ⏳ pas commencé · ➖ sans objet.

## 1. Jalons atteints

### Couloir UI / UX

| Prévu (v1) | Mois prévu | Statut | Constat |
|---|---|---|---|
| Audit du contraste des couleurs | M1 | ⏳ | Pas d'audit dédié. Lighthouse Accessibilité = 100 sur l'accueil et le cockpit (vérification automatique seulement). |
| Simplifier la navigation et le parcours (vue cockpit) | M2 | ⏳ | Non commencé. Devient la priorité n° 1 (voir partie 2). |
| CSS mobile first (US4) | M4 et M5 | ⚠️ | Fait en M2 (`3453d7b`). Mobile first en place avec 4 paliers (480, 768, 1024, 1200), mise en page en Grid. Poids CSS −5,9 % seulement (cible −30 % / < 8 Ko : le build faisait déjà 7,45 Ko). |

### Couloir Développement

| Prévu (v1) | Mois prévu | Statut | Constat |
|---|---|---|---|
| Suppression du polling (US1) | M1 | ✅ | `9274644`. Aucun `setInterval`, bouton « Actualiser les données ». |
| Pagination backend (US3) | M2 | ⚠️ | `2de2aaa`. API paginée, Table 153,7 → 24,6 Ko. DOM de la Table 274 → 298 éléments : la cible ≤ 100 n'est pas atteinte. |
| Implémenter le parcours simplifié | M2 | ⏳ | Dépend de la conception UX, non commencé. |
| Chargement à la demande | M3 | ✅ | C'est la même chose que « Lazy loading (US2) » de M4 : la roadmap v1 le compte deux fois. `c1406e1`, données à l'arrivée 156,2 → 8,5 Ko. |
| Suppression des assets inutilisés | M3 | ✅ | Images (`7631449`), police `IBM Plex Sans` (`1030cbc`), dossier `assets/` et ses références (`8a0837a`). |
| Lazy loading (US2) | M4 | ✅ | Voir ci-dessus. |
| Cache HTTP (US6) | M4 | ✅ | `cb0f72b`. `records` et `settings` en `public, max-age=60`. |
| Fin des re-renders inutiles (`useMemo`) | M5 | ➖ | Sans objet : le motif (un re-render toutes les 5 s) a disparu avec le polling (US1). Deux `useMemo` légers existent depuis le commit initial et sont conservés. Constat fondé sur le code, non mesuré (pas de profil React). |
| Nettoyage des logs de debug en prod (US6) | M5 | ✅ | `cb0f72b`. Log de requête coupé quand `NODE_ENV=production`. |
| Bundle JS de production (US5) | M6 | ⚠️ | Aucune modification de code : `vite build` produit déjà du JS de production. Ajout de `npm run prod`. JS transféré 1 708 Ko (serveur de dev) → 58,4 Ko. Le score « Unused JavaScript » reste à 0 (24,9 Ko signalés, seuil de 20 Ko par fichier). |

### Couloir Mesure et qualité

| Prévu (v1) | Mois prévu | Statut | Constat |
|---|---|---|---|
| KPI fixés par US | M1 | ✅ | `backlog.md`. Plusieurs cibles se sont révélées mal calibrées (voir `backlog_V2.md`, corrections n° 3 à 5). |
| Mesure initiale EcoIndex, GreenIt, Lighthouse | M1 | ✅ | [audit_initial.md](./audit_initial.md). Mesurée sur le serveur de développement. |
| Analyse des usages et des ressources | M3 | ⚠️ | Ressources analysées (images, police, JS, CSS inutilisés, `scripts/analyze.mjs`). Les usages réels (parcours des utilisateurs) ne le sont pas. |
| Tests de sobriété (CPU, volume transféré) | M4 | ⚠️ | Volume transféré mesuré (Lighthouse, GreenIt). CPU et mémoire au repos relevés avec le gestionnaire de tâches Chrome ([audit_final.md](./audit_final.md) : CPU 0,7 % → 0 à 0,2 %, mémoire 54 500 → ~29 400 à 32 900 ko, dev contre production). **Non mesurés** : CPU et mémoire au lancement de la page, CPU du serveur, coût de rendu (profil React). |
| Tests de non-régression visuelle | M5 | ⚠️ | Faits pour la US4 : 5 écrans × 7 largeurs, comparaison pixel par pixel avec Playwright. Hors dépôt et non automatisés. |
| Validation des KPI | M6 | ⚠️ | Faite en avance dans [audit_final.md](./audit_final.md) ; 3 cibles non atteintes (voir partie 3). |
| Comparatif avant/après | M6 | ✅ | Tableau d'évolution de [audit_final.md](./audit_final.md) et `backlog_V2.md`. Réserve : l'initial est mesuré en dev, le final en production. |

### Couloir Pilotage et contenu

| Prévu (v1) | Mois prévu | Statut | Constat |
|---|---|---|---|
| Roadmap et backlog diffusés | M1 | ✅ | Présentation du 06/11/2026, `backlog.md`, `cartographie_projet.md`. |
| Rétro Sprint Vert | M3 | ⏳ | Pas faite. La matière existe : `backlog_V2.md` (corrections de la v1). |
| Retour d'expérience avec indicateur avant/après | M4 | ⚠️ | Les chiffres sont là ([audit_final.md](./audit_final.md)), mais pas encore mis en forme (slide ou note). |
| Vidéo tuto Git + EcoIndex | M5 | ⏳ | Pas commencée. |
| Préparation de la soutenance | M6 | ⏳ | Le support actuel contient des chiffres de la v1 : à réaligner (voir partie 4). |

### Tableau de bord des KPI (cibles de `cartographie_projet.md`, section 5)

| KPI | Initial | Cible | Final | État |
|---|---:|---:|---:|:---:|
| EcoIndex accueil | 93,65 | ≥ 95 | 97,14 | ✅ |
| EcoIndex cockpit | 69,73 (C) | ≥ 80 | 81,9 (A) | ✅ |
| Lighthouse Performance | 60 | ≥ 85 | 100 | ✅ ¹ |
| Bundle JS transféré | 1,66 Mo | < 500 Ko | 58,4 Ko | ✅ ¹ |
| Requêtes API | 48 / min | < 5 / min | aucun appel périodique | ✅ |
| GES cockpit | 1,61 g | < 1,0 g | 1,36 g | ❌ |
| Eau cockpit | 2,41 cl | < 1,5 cl | 2,04 cl | ❌ |
| DOM cockpit | 366 | < 100 | 366 | ❌ |

¹ L'initial est mesuré sur le serveur de développement, le final sur le build de production : une grande part de l'écart vient du changement d'environnement, pas du code (`backlog_V2.md`, correction n° 1).

## 2. Re-priorisation

Principe : les six US prévues sont faites, donc on classe les travaux restants selon **l'écart qui reste entre les mesures et les cibles**, et non plus selon l'ordre de la roadmap v1.

| Priorité | Travail | Pourquoi | Origine |
|---|---|---|---|
| **1 - Haute** | **Parcours cockpit simplifié** (UX puis dev), en visant moins d'éléments DOM | Le DOM du cockpit est resté à 366 : la pagination ne l'a pas touché. C'est le plus gros levier restant pour le GES (1,36 g contre une cible < 1,0) et l'eau (2,04 cl contre < 1,5). Regroupe deux lignes v1 (UX M2 et Dev M2). | Prévu en M2, **décalé** : conception en M2, code en M3 |
| **2 - Haute** | **Compléter la mesure du CPU et de la mémoire** : au lancement de la page, côté serveur, profil React, et comparaison production contre production | Seul un relevé manuel au repos existe, et il compare dev et production. | Déjà prévu, **avancé** de M4 à M3 |
| **3 - Moyenne** | **Servir le build depuis le backend** avec cache long (`immutable`) sur les fichiers à hash, et **compression** des réponses | GreenIt signale 2 ressources sans cache et 89,8 % de ressources compressées (seuil 95 %). Remet en jeu le critère `immutable` de la US6, devenu sans objet. Pertinent aussi comme règle ReWind (hébergement sobre). | **Nouveau** (issu de l'audit final) |
| **4 - Moyenne** | **Audit du contraste** (manuel, thème clair et sombre) | Faible coût, aucun risque pour le reste. Lighthouse Accessibilité 100 couvre la partie automatique. | Prévu en M1, **décalé** à M3 |
| **5 - Moyenne** | **Non-régression visuelle automatisée** (scripts Playwright versionnés) | Le test fait pour la US4 existe mais hors dépôt. Indispensable avant de toucher au cockpit. | Prévu en M5, **avancé** avant le parcours simplifié |
| **6 - Basse** | Cache de `/api/analytics`, feuille de style `@media print` | Gains faibles pour un tableau de bord interne. | **Nouveau** (`backlog_V2.md`, « Reste à faire ») |
| **En cours** | **Budget éco en intégration continue** (Lighthouse CI, GitHub Actions) : seuils sur le JS, le poids, les requêtes et le DOM, mesurés sur le build de production à chaque modification de `heavy-ops/` | Transforme les cibles en contrôle automatique, ce qui protège les changements à venir (parcours cockpit simplifié). Premier run sur GitHub le 18/12/2026 : réussi, sans avertissement, avec les mêmes poids qu'en local (JS 58 408 o, cockpit 70 325 o). Seuils encore en avertissement : un seul run ne suffit pas à les rendre bloquants. La partie SonarQube du fichier fourni n'est pas retenue (pas de serveur SonarQube). | **Nouveau** (proposé par l'enseignant) |
| **Abandonné** | Découpe `React.lazy` et séparation du vendor pour atteindre « Unused JavaScript » = 1 | Testée en copie isolée : 22,3 Ko puis 21,4 Ko restent au-dessus du seuil de 20 Ko par fichier. Coût de complexité sans gain mesurable. | US5 : objectif retiré |
| **Abandonné** | **`useMemo`** (fin des re-renders inutiles) | Le re-render toutes les 5 s venait du polling, supprimé par la US1. Les deux `useMemo` restants portent sur des conversions légères. Pas de gain attendu. | Prévu en M5 : motif disparu |

### KPI à reformuler

| US | Cible v1 | Problème | Proposition |
|---|---|---|---|
| US3 | DOM ≤ 100 sur la Table | 20 lignes × ~12 éléments dépassent déjà 240 éléments | « ≤ 20 lignes rendues » pour la Table ; DOM < 100 déplacé vers le parcours cockpit simplifié |
| US4 | CSS ~12 → < 8 Ko | Le build faisait déjà 7,45 Ko | « Unused CSS Rules » = 0 (non mesuré à ce jour) |
| US5 | « Unused JavaScript » = 1 | Binaire, seuil de 20 Ko par fichier, inatteignable sans découpe lourde | JS « inutilisé » < 50 Ko (atteint : 24,9 Ko) |
| US2 | < 600 Ko mesuré par GreenIt | Atteinte grâce au build de production plus qu'à la US2 | Garder la cible, mesurer chaque US séparément |

## 3. Roadmap v2

![Roadmap v2](./resources/cartographie_projet_V2_roadmap.png)

<details>
<summary>Version texte du même tableau (modifiable). En <strong>gras</strong> : ce qui change par rapport à la v1.</summary>

| | M1 (nov.) | M2 (déc.) | M3 (janv.) | M4 (fév.) | M5 (mars) | M6 (avril) |
|---|---|---|---|---|---|---|
| **UI / UX** | | ✅ CSS mobile first (US4, **avancé**) ; **conception du parcours cockpit simplifié** | **Audit du contraste** (manuel, **décalé** depuis M1) | | Ajustements du parcours après tests | |
| **Développement** | ✅ Suppression du polling (US1) | ⚠️ Pagination (US3) ; ✅ lazy loading (US2) ; ✅ cache HTTP et logs (US6) ; ⚠️ bundle de production (US5) ; ✅ suppression des assets | **Parcours simplifié côté code** (cible DOM) | **Build servi par le backend, cache long, compression** | | Corrections issues de la validation |
| **Mesure et qualité** | ✅ KPI fixés, mesure initiale | ✅ Mesure finale et comparatif avant/après ([audit_final.md](./audit_final.md), **avancé**) ; ✅ **budget éco en CI** (Lighthouse CI, **nouveau**, premier run GitHub réussi le 18/12/2026, seuils en avertissement) | ⚠️ **Mesure CPU et mémoire** (**avancé**, à compléter) ; **non-régression visuelle automatisée** (**avancé**) ; **seuils du budget éco passés en erreur** (**nouveau**, après un premier run GitHub) | Tests de sobriété (CPU, volume transféré) | Non-régression visuelle sur le parcours simplifié | **Validation finale des KPI reformulés**, comparatif v2 |
| **Pilotage et contenu** | ✅ Roadmap et backlog diffusés | ✅ `backlog_V2.md`, `audit_final.md`, `cartographie_projet_V2.md` ; ▶ **réalignement de `cartographie_projet.md` et du support sur les chiffres finaux** | Rétro Sprint Vert | ⚠️ Retour d'expérience avec indicateur avant/après | Vidéo tuto Git + EcoIndex | **Checklist de conception ReWind** ; préparation de la soutenance |

</details>

Ce qui a changé par rapport à la v1 :

- **Avancé** : mesure CPU (de M4 à M3), non-régression visuelle (de M5 à M3).
- **Décalé** : parcours simplifié (conception en M2, code en M3 au lieu de M2), audit du contraste (de M1 à M3). Ils restent prioritaires, ils n'ont pas été commencés.
- **Fusionné** : « Chargement à la demande » (M3) et « Lazy loading (US2) » (M4), qui désignaient la même US.
- **Retiré** : la découpe `React.lazy` pour le score « Unused JavaScript » ; `useMemo`, dont le motif (le re-render toutes les 5 s) a disparu avec le polling.
- **Ajouté** : serveur de build avec cache long et compression ; budget éco en CI (Lighthouse CI) ; réalignement du support ; checklist de conception ReWind (c'est le livrable final annoncé par la page 7 : « les enseignements alimentent la checklist de conception de ReWind »).

## 4. Points d'attention

- **Le support et `cartographie_projet.md` contiennent encore les chiffres de la v1** (2 013 Ko, 366 éléments DOM, 1,66 Mo de JS) : ils décrivaient le serveur de développement. À réaligner avant toute nouvelle présentation, sinon la cohérence deck / repo, point évalué, se dégrade.
- **Calendrier des mois** : si M1 correspond à une autre date que novembre, seuls les intitulés de mois changent ; l'ordre des travaux reste valable.
- **Rien n'a été mesuré sur ReWind** : tous les chiffres viennent de heavy-ops, qui sert de repo miroir. La checklist de conception est un transfert de constats, pas une mesure.
- **Le budget éco en CI n'a tourné qu'une fois sur GitHub** (18/12/2026) : réussi, sans avertissement, avec les mêmes poids qu'en local. Les temps mesurés peuvent fluctuer davantage sur un runner partagé (LCP du cockpit entre 0,76 et 1,36 s sur les trois mesures), d'où des seuils encore en avertissement ; passer en erreur ceux qui portent sur des tailles et des nombres de requêtes (stables) est possible après quelques runs.
- **Les propositions de la partie 2 sont à valider** : elles s'appuient sur les mesures, mais l'ordre dépend aussi de la charge disponible d'ici avril.
