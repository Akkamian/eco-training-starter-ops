// Script Puppeteer appele par Lighthouse CI avant chaque mesure (voir lighthouserc.cjs).
//
// 1. Connexion : dans heavy-ops, la session est un jeton stocke dans localStorage (cle « ops-session »),
//    obtenu en appelant POST /api/session. Sans ce jeton, la page « / » affiche la connexion ;
//    avec, elle affiche le cockpit. Une URL terminee par ?cockpit demande donc une session ouverte.
// 2. Cache : le stockage n'est pas remis a zero par Lighthouse (sinon la session serait perdue),
//    donc le cache du navigateur est vide ici. Sans cela, les poids mesures seraient ceux de
//    requetes revalidees (quelques octets) et non ceux d'un premier chargement.
module.exports = async (browser, { url }) => {
  const { origin, searchParams } = new URL(url);
  const wantsSession = searchParams.has('cockpit');

  // Appel de connexion fait depuis Node : la page d'erreur chargee plus bas interdit tout fetch (CSP).
  let token;
  if (wantsSession) {
    const response = await fetch(`${origin}/api/session`, { method: 'POST' });
    ({ token } = await response.json());
  }

  const page = await browser.newPage();

  // localStorage n'est accessible qu'une fois un document de la bonne origine charge.
  // On charge une reponse d'erreur de l'API : aucun fichier de l'application ne se retrouve en cache.
  await page.goto(`${origin}/api/session`, { waitUntil: 'domcontentloaded' });

  await page.evaluate((sessionToken) => {
    if (sessionToken) window.localStorage.setItem('ops-session', sessionToken);
    else window.localStorage.removeItem('ops-session');
  }, token);

  const client = await page.createCDPSession();
  await client.send('Network.clearBrowserCache');

  await page.close();
};
