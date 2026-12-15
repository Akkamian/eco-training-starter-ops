import { execSync } from 'node:child_process';
import { concurrently } from 'concurrently';

// Lance l'application comme en production : build, puis backend (NODE_ENV=production) et frontend compile.
// NODE_ENV est defini par commande, donc la meme ligne fonctionne sous Windows, macOS et Linux.
execSync('npm run build', { stdio: 'inherit' });

console.log('Frontend: http://localhost:4173');
console.log('Backend: http://localhost:4100');

const { result } = concurrently(
  [
    { name: 'back', prefixColor: 'magenta', command: 'npm run start --workspace backend', env: { NODE_ENV: 'production' } },
    { name: 'front', prefixColor: 'cyan', command: 'npm run preview --workspace frontend' }
  ],
  { killOthersOn: ['failure'] }
);

result.catch(() => process.exit(1));
