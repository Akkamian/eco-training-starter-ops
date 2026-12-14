import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..');

function readJson(relativePath: string) {
  return JSON.parse(readFileSync(path.join(projectRoot, relativePath), 'utf8'));
}

type RecordRow = { team: string; status: string; score: number; history: unknown[] };

// Agrégats calculés côté serveur pour que le front n'ait pas à télécharger toute la liste des dossiers.
function summarizeRecords() {
  const records = readJson('data/records.json') as RecordRow[];
  const statusCounts: Record<string, number> = {};
  const buckets: Record<string, { total: number; scoreTotal: number; warningCount: number; reviewCount: number }> = {};

  for (const record of records) {
    statusCounts[record.status] = (statusCounts[record.status] ?? 0) + 1;

    const bucket = (buckets[record.team] ??= { total: 0, scoreTotal: 0, warningCount: 0, reviewCount: 0 });
    bucket.total += 1;
    bucket.scoreTotal += record.score;
    if (record.status === 'warning') bucket.warningCount += 1;
    if (record.status === 'review') bucket.reviewCount += 1;
  }

  const teams = Object.entries(buckets)
    .map(([key, bucket]) => ({
      key,
      total: bucket.total,
      average: Math.round(bucket.scoreTotal / bucket.total),
      warningCount: bucket.warningCount,
      reviewCount: bucket.reviewCount
    }))
    .sort((left, right) => right.average - left.average);

  const urgentRecords = records
    .filter((record) => record.status !== 'ok' || record.score >= 70)
    .sort((left, right) => right.score + right.history.length * 4 - (left.score + left.history.length * 4))
    .slice(0, 6);

  return { statusCounts, teams, urgentRecords };
}

const QUASI_STATIC_CACHE = 'public, max-age=60';

const app = express();
app.use(cors());
app.use(express.json());
// Pas de log de chaque requête en production (coût CPU/IO inutile).
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log('[ops-api] ' + req.method + ' ' + req.url);
    next();
  });
}
app.use('/assets', express.static(path.join(projectRoot, 'assets'), { maxAge: '1y', immutable: true }));
app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.post('/api/session', (_req, res) => {
  res.json({ token: 'training-session', user: 'eco-learner', expiresIn: 3600 });
});

app.get('/api/dashboard', (_req, res) => {
  const analytics = readJson('data/analytics.json');
  res.json({
    summary: analytics.summary,
    charts: analytics.charts,
    logs: analytics.logs.slice(0, 20),
    ...summarizeRecords(),
    generatedAt: new Date().toISOString()
  });
});

app.get('/api/records', (req, res) => {
  res.setHeader('Cache-Control', QUASI_STATIC_CACHE);
  const records = readJson('data/records.json') as unknown[];
  const limit = Math.min(Math.max(parseInt(String(req.query.limit), 10) || 20, 1), 100);
  const page = Math.max(parseInt(String(req.query.page), 10) || 1, 1);
  res.json({ items: records.slice((page - 1) * limit, page * limit), total: records.length, page, limit });
});

app.get('/api/analytics', (_req, res) => {
  res.json({ ...readJson('data/analytics.json'), ...summarizeRecords() });
});

app.get('/api/settings', (_req, res) => {
  res.setHeader('Cache-Control', QUASI_STATIC_CACHE);
  const analytics = readJson('data/analytics.json');
  res.json(analytics.settings);
});

app.listen(4100, () => {
  console.log('heavy-ops backend running on http://localhost:4100');
});
