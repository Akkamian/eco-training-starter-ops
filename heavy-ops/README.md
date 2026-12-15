# heavy-ops

## Contexte pedagogique

Repo miroir pedagogique d un dashboard metier / SaaS interne. Il permet d observer les effets d un polling agressif, de gros datasets charges d un coup, de calculs inutiles cote client et d une interface trop dense.

Ce projet est volontairement fonctionnel mais non optimise. Il sert de support d analyse et d experimentation dans un cadre de formation.

## Perimetre fonctionnel

- Login
- Dashboard principal
- Table de donnees
- Graphiques / analytics
- Parametres

## Anti-patterns presents

- polling agressif
- gros datasets charges d un coup
- graphiques inutiles
- re-renders frequents
- calculs client inutiles
- aucune pagination efficace
- appels repetes
- logs bavards

## Lancement

`npm install`

`npm run dev`

Frontend: http://localhost:5173

Backend: http://localhost:4100

### Lancement en mode production

`npm run prod`

Ce script construit le projet (`npm run build`), puis lance le backend avec `NODE_ENV=production` (plus de log de chaque requete) et le frontend compile.

Frontend: http://localhost:4173 (les appels /api sont envoyes au backend sur le port 4100)

Pour lancer les deux a la main : `npm run build`, puis `npm run start --workspace backend` et `npm run preview --workspace frontend` dans deux terminaux. Dans ce cas, definir `NODE_ENV=production` avant de lancer le backend (bash: `NODE_ENV=production npm run start --workspace backend`, PowerShell: `$env:NODE_ENV='production'` puis la meme commande).

## Mesure et outillage

Mesurer sur la version production (voir ci-dessus) et non sur `npm run dev` : le serveur de developpement sert React en mode developpement et des modules non minifies (environ 1,7 Mo de JS transfere contre environ 58 Ko pour le build, mesures Lighthouse sur le dashboard). Les chiffres du serveur de developpement ne representent pas ce qu un utilisateur telechargerait.

- Lighthouse sur dashboard
- charge CPU et memoire dans le navigateur
- nombre d appels repetes en reseau
- temps de rendu et ressenti utilisateur

### Commandes utiles

- `npm run analyze`
- `npm run lighthouse`
- Lighthouse dans le navigateur Chrome
- EcoIndex via l'extension ou le site dedie
