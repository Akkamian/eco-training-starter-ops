# Audit final du projet
Stratégie : même protocole que l'[audit initial](./audit_initial.md), pour pouvoir comparer : récupérer les données de performance de
- la page d'accueil
- puis de la vue cockpit

Conditions de mesure : audit réalisé le 15/12/2026 sur la **version de production** (`npm run prod`, http://localhost:4173), après la mise en œuvre des user stories 1 à 6 (voir [backlog_V2.md](./heavy-ops/backlog_V2.md)). L'audit initial avait été réalisé sur le **serveur de développement** (http://localhost:5173) : une partie de l'écart observé vient de ce changement d'environnement et non du seul code (voir « Limites de la comparaison »).

## Lightouse

**Page d'accueil :**  
![Lighthouse page d'accueil : scores](./resources/audit_final/Af_1.png)

![Lighthouse page d'accueil : métriques](./resources/audit_final/Af_2.png)

**Vue Cockpit**  

![Lighthouse vue cockpit : scores](./resources/audit_final/Af_3.png)

![Lighthouse vue cockpit : métriques](./resources/audit_final/Af_4.png)

| Page | Mesure | Performance | Accessibilité | Bonnes pratiques | SEO | FCP | LCP | TBT | CLS | Speed Index |
|------|--------|------------:|--------------:|-----------------:|----:|----:|----:|----:|----:|------------:|
| Accueil | Initial (dev, mobile) | 60 | 100 | 96 | 82 | 5,8 s | 10,1 s | 0 ms | 0 | 5,8 s |
| Accueil | **Final (production)** | **100** | 100 | **100** | 82 | **0,3 s** | **0,3 s** | 0 ms | 0 | **0,3 s** |
| Cockpit | Initial (dev, mobile) | 60 | 100 | 96 | 82 | 5,8 s | 10,1 s | 0 ms | 0 | 5,8 s |
| Cockpit | **Final (production)** | **100** | 100 | **100** | 45 | **0,5 s** | **0,5 s** | 0 ms | 0 | **0,6 s** |

Les valeurs initiales viennent des rapports `heavy-ops/localhost_initial_*.report.html`, les valeurs finales des captures ci-dessus.

Task manager de Chrome (page cockpit, colonne « Espace mémoire utilisé », relevé manuel au repos après l'audit) :

| | Initial (dev) | Final (production) |
|---|---:|---:|
| CPU au repos | 0,7 % à chaque appel réseau (polling toutes les 5 s) | 0 à 0,2 % |
| Mémoire au repos | 54 500 ko | 32 900 ko, puis 29 388 ko (la valeur fluctue) |
| CPU au lancement de la page | 5 % | non relevé |
| Mémoire au lancement de la page | 80 000 ko | non relevé |

Réserves : relevé instantané non répété (pas de médiane sur plusieurs passages), et l'initial a été mesuré sur le serveur de développement (React en mode développement, 13 fichiers JS), le final sur le build de production. La baisse de mémoire n'est donc pas attribuable au seul code. Le CPU à peu près nul au repos s'explique en revanche directement par la suppression du polling (US1).

## GreenIt
**Page d'accueil**  

| Date | URL | Nombre de requêtes | Taille de la page (Ko) | Taille du DOM | GES (gCO2e) | Eau (cl) | EcoIndex | Note |
|------|-----|-------------------:|-----------------------:|--------------:|------------:|----------:|----------:|:----:|
| 15/12/2026 10:32 | http://localhost:4173/ | 3 | 0 (191) | 20 | 1.06 | 1.59 | 97.14 | A |

**Vue Cockpit**  

| Date | URL | Nombre de requêtes | Taille de la page (Ko) | Taille du DOM | GES (gCO2e) | Eau (cl) | EcoIndex | Note |
|------|-----|-------------------:|-----------------------:|--------------:|------------:|----------:|----------:|:----:|
| 15/12/2026 10:39 | http://localhost:4173/ | 4 | 2 | 366 | 1.36 | 2.04 | 81.9 | A |

Évolution par rapport à l'audit initial :

| Indicateur | Accueil initial | Accueil final | Cockpit initial | Cockpit final |
|------------|----------------:|--------------:|----------------:|--------------:|
| Nombre de requêtes | 21 | **3** | 22 | **4** |
| Taille de la page (Ko) | 13 | 0 (191) ¹ | 2013 | 2 ¹ |
| Taille du DOM | 21 | 20 | 366 | 366 |
| GES (gCO2e) | 1.13 | 1.06 | 1.61 | 1.36 |
| Eau (cl) | 1.69 | 1.59 | 2.41 | **2.04** |
| EcoIndex | 93.65 | **97.14** | 69.73 | **81.9** |
| Note | A | A | C | **A** |

EcoIndex moyen par parcours (tableur `EcoIndex_Audit_Final.xlsx`) : 81.69 → **89.52**, note A.

¹ GreenIT-Analysis indique la taille transférée, suivie entre parenthèses de la taille décompressée. Pour la page d'accueil : 0 Ko transférés pour 191 Ko décompressés. Le 0 vient vraisemblablement du cache du navigateur (les fichiers étaient déjà chargés), et les 191 Ko correspondent au poids du build (JavaScript, CSS et HTML). À froid, le poids transféré est de l'ordre de 60 Ko : EcoIndex.fr relève 0,061 Mo et 3 requêtes sur la page d'accueil (voir ci-dessous). Pour le cockpit, les 2 Ko sont vraisemblablement sous-estimés pour la même raison : Lighthouse a mesuré 70 Ko et 4 requêtes lors du travail sur la US 5.

## EcoIndex

**Page d'accueil**  
![EcoIndex page d'accueil : score](./resources/audit_final/EcoIndex_F_1.png)
![EcoIndex page d'accueil : empreinte](./resources/audit_final/EcoIndex_F_2.png)
![EcoIndex page d'accueil : détails du score](./resources/audit_final/EcoIndex_F_3.png)

**Vue Cockpit**  
Non disponible : le site EcoIndex ne peut pas se connecter, il n'analyse donc que la page publique. Le même constat vaut pour l'audit initial, dont les captures « Vue Cockpit » (`EcoIndex_I_4` à `EcoIndex_I_6`) montrent en réalité la page de connexion.

| Page d'accueil (EcoIndex.fr) | Audit initial | Audit final |
|------------------------------|--------------:|------------:|
| Score | 93 / 100 (A) | **96 / 100 (A)** |
| Classement de la page | 6523 / 594401 | 2251 / 666565 |
| Poids de la page | 0,296 Mo | **0,061 Mo** |
| Éléments du DOM | 21 | 20 |
| Requêtes | 14 | **3** |

Empreinte estimée de la page d'accueil pour 1000 visites par mois (audit final) : 16,2 l d'eau et 1,08 kgCO2e. Repères du détail du score : poids médian 2,41 Mo (cible 1,024), 693 éléments du DOM (cible 600), 78 requêtes (cible 40).

## Diagnostic des performances d'éco-conception et analyse

Les résultats de l'audit final confirment l'effet des actions menées : les deux pages obtiennent 100 en performance, accessibilité et bonnes pratiques sous Lighthouse, la note GreenIT du cockpit passe de C à A, et le nombre de requêtes à l'ouverture du cockpit passe de 22 à 4. Le détail des mesures et des critères de chaque action figure dans [backlog_V2.md](./heavy-ops/backlog_V2.md).

Points forts du projet :
- mode sombre déjà implémenté
- Lighthouse : 100 en performance, accessibilité et bonnes pratiques sur les deux pages
- EcoIndex : note A sur la page d'accueil (96 / 100) et sur le cockpit (81,9 selon GreenIT-Analysis)
- 4 requêtes au chargement du cockpit au lieu de 22, et plus aucune requête automatique répétée

Suites données aux points d'amélioration de l'audit initial :

| Point de l'audit initial | Suite donnée |
|--------------------------|--------------|
| 4 appels au backend toutes les 5 secondes (48 req/min) | ✅ remplacés par un bouton « Actualiser » (US 1) |
| Tous les contenus chargés au chargement de la page : lazy loading, pagination | ✅ chargement par page (US 2) et pagination côté backend (US 3) |
| Chargement à la demande des barcharts | ❌ non traité |
| Parcours utilisateur complexe et redondant | ❌ non traité |
| Cache désactivé en backend | ⚠️ `records` et `settings` en cache 60 s (US 6) ; voir « Points restants » pour les fichiers du build |
| Images volumineuses et inutilisées dans /assets | ✅ supprimées |
| CSS construit en desktop first | ✅ mobile first (US 4) |
| Police inutile (IBM Plex Sans) | ✅ supprimée |
| Nombreux console.log backend | ✅ désactivés quand `NODE_ENV=production` (US 6) |
| Re-render toutes les 5 secondes | ✅ plus de polling, donc plus de re-render périodique |

Points restants :

- **Taille du DOM du cockpit inchangée (366 éléments)** : la pagination agit sur la page Table, pas sur la vue générale.
- **SEO** : 82 sur la page d'accueil, mais 45 sur la mesure du cockpit. Un contrôle sur la même version, en local, donne 82 pour le cockpit comme à l'audit initial, avec les deux mêmes points faibles : pas de meta description et un `robots.txt` invalide (l'application renvoie sa page d'accueil à la place). Le 45 vient donc très probablement des conditions de cette mesure précise ; la cause n'a pas été identifiée.
- **GreenIT : « Add Expires or Cache-Control headers »** : en échec. Le serveur de prévisualisation (`vite preview`) envoie `Cache-Control: no-cache` sur le JavaScript et le CSS du build. Une vraie mise en production devrait servir ces fichiers avec un cache long (`max-age=31536000, immutable`).
- **GreenIT : « Compresser les ressources »** (seuil de 95 %) : 89,8 % relevé lors d'un premier passage sur la page Analyse. Les réponses JSON de l'API ne sont pas compressées (`/api/dashboard` 8,5 Ko, `/api/analytics` 12,8 Ko) car le backend n'a pas de compression activée.
- **GreenIT : « Fournir une feuille de style print »** : en échec, le CSS n'a aucun `@media print`.

Limites de la comparaison :
- L'audit initial est réalisé sur le serveur de développement (React en mode développement, modules non minifiés), l'audit final sur la version de production : l'écart de performance mélange l'effet du code et celui de l'environnement.
- Les captures Lighthouse finales n'indiquent pas le mode (mobile ou desktop). Les valeurs de 0,3 à 0,5 s suggèrent un mode desktop, alors que l'audit initial était en mode mobile (réseau lent émulé) : pour une comparaison équivalente en mobile émulé, une mesure faite pendant le travail sur la US 5 donne, sur la version de production, un LCP de 1,4 s et une performance de 100.
- Les poids relevés par GreenIT-Analysis sont sous-estimés (cache du navigateur, voir la note ¹) ; les valeurs d'EcoIndex.fr et de Lighthouse, mesurées à froid, sont plus fiables pour le poids de la page.
