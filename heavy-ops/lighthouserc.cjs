// Budget eco / performance de heavy-ops avec Lighthouse CI.
//
// Principe : mesurer le build de production (npm run prod), jamais le serveur de developpement,
// sur deux parcours : la page de connexion (/) et le cockpit apres connexion (/?cockpit).
// Chaque URL est mesuree 3 fois, a cache vide, et on retient la mediane.
//
// Lancer en local (depuis heavy-ops) :
//   npm install --no-save puppeteer-core@24
//   CHROME_PATH="chemin/vers/chrome" npx @lhci/cli@0.17.0 autorun
// Les rapports sont ecrits dans lhci-reports/.
//
// Niveau « warn » : un depassement s'affiche mais ne fait pas echouer le job.
// Une fois les mesures stables, passer les seuils voulus en 'error' pour bloquer une regression.

const BASE = 'http://localhost:4173';
const RUNS = 3;

// Une URL repetee = une mesure de plus, precedee du script scripts/lhci-login.cjs qui vide le cache.
// (numberOfRuns > 1 enchainerait les passages sur un cache deja rempli par le passage precedent.)
const repeat = (url) => Array(RUNS).fill(url);

// Seuils : valeur mesuree + marge, pour detecter une regression (et non la cible du projet).
// Cibles du projet pour memoire : JS transfere < 500 Ko, DOM du cockpit < 100 (non atteinte : 366).
const median = { aggregationMethod: 'median-run' };

module.exports = {
  ci: {
    collect: {
      url: [...repeat(`${BASE}/`), ...repeat(`${BASE}/?cockpit`)],
      numberOfRuns: 1,
      startServerCommand: 'npm run prod',
      // Ligne affichee par `vite preview` une fois en ecoute (le motif est insensible a la casse :
      // « Local » correspondrait aussi a « localhost » de la ligne « Frontend: » affichee plus tot).
      startServerReadyPattern: 'Network',
      startServerReadyTimeout: 120000,
      puppeteerScript: './scripts/lhci-login.cjs',
      puppeteerLaunchOptions: { args: ['--no-sandbox'] },
      chromePath: process.env.CHROME_PATH,
      settings: { disableStorageReset: true },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: '.*',
          ...median,
          assertions: {
            'categories:performance': ['warn', { minScore: 0.9 }],
            'categories:accessibility': ['warn', { minScore: 0.95 }],
            'categories:best-practices': ['warn', { minScore: 1 }],
            'errors-in-console': ['warn', { minScore: 1 }],
            'resource-summary:script:size': ['warn', { maxNumericValue: 100000 }],
            'resource-summary:total:count': ['warn', { maxNumericValue: 6 }],
            'total-byte-weight': ['warn', { maxNumericValue: 120000 }],
          },
        },
        {
          matchingUrlPattern: '.*\\?cockpit$',
          ...median,
          assertions: {
            'dom-size-insight': ['warn', { maxNumericValue: 400 }],
          },
        },
      ],
    },
    upload: {
      target: 'filesystem',
      outputDir: './lhci-reports',
    },
  },
};
