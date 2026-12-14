import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';

type SummaryCard = { label: string; value: string };
type DashboardPayload = RecordSummary & {
  summary: SummaryCard[];
  charts: Array<{ label: string; points: number[] }>;
  logs: Array<{ level: string; message: string; source: string }>;
  generatedAt: string;
};
type RecordRow = {
  id: string;
  team: string;
  owner: string;
  status: string;
  score: number;
  createdAt: string;
  notes: string;
  history: Array<{ timestamp: string; message: string }>;
};
type RecordsPage = { items: RecordRow[]; total: number; page: number; limit: number };
type SettingsPayload = {
  pollingMs: number;
  autoRefresh: boolean;
  retainedWidgets: string[];
};
type AnalyticsPayload = RecordSummary & {
  summary: SummaryCard[];
  charts: Array<{ label: string; points: number[] }>;
  logs: Array<{ level: string; message: string; source: string }>;
  settings: SettingsPayload;
};
type TeamSnapshot = {
  key: string;
  label: string;
  total: number;
  average: number;
  warningCount: number;
  reviewCount: number;
};
type StatusSnapshot = {
  key: string;
  label: string;
  count: number;
  tone: string;
};
// Agrégats calculés par le backend (/api/dashboard et /api/analytics) : le front ne télécharge plus tous les dossiers.
type TeamStats = Omit<TeamSnapshot, 'label'>;
type RecordSummary = {
  statusCounts: Record<string, number>;
  teams: TeamStats[];
  urgentRecords: RecordRow[];
};

const TEAM_LABELS: Record<string, string> = {
  support: 'Support premium',
  ops: 'Exploitation',
  sales: 'Activation commerciale',
  legal: 'Conformite'
};

const STATUS_META: Record<string, { label: string; tone: string }> = {
  ok: { label: 'Stable', tone: 'stable' },
  warning: { label: 'Sous surveillance', tone: 'warning' },
  review: { label: 'A arbitrer', tone: 'review' }
};

const CHART_TITLES = [
  'Flux support',
  'Escalades grands comptes',
  'Validation metier',
  'Conformite documentaire',
  'Traitement prioritaire',
  'Rappels terrain'
];

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error('Echec sur ' + url);
  }
  return response.json() as Promise<T>;
}

// Chargement à la demande : la requête part au montage du composant (donc à la navigation)
// et se rejoue quand refreshKey change (bouton « Actualiser »).
function useFetchJson<T>(url: string, refreshKey: number) {
  const [result, setResult] = useState<{ url: string; data?: T; error?: string } | null>(null);
  const lastRefreshKey = useRef(refreshKey);

  useEffect(() => {
    // Un clic sur « Actualiser » doit contourner le cache HTTP (max-age côté backend), pas seulement relancer la requête.
    const forceRefresh = lastRefreshKey.current !== refreshKey;
    lastRefreshKey.current = refreshKey;
    const controller = new AbortController();
    fetchJson<T>(url, { signal: controller.signal, cache: forceRefresh ? 'reload' : 'default' })
      .then((data) => setResult({ url, data }))
      .catch((fetchError) => {
        if (!controller.signal.aborted) {
          setResult({ url, error: fetchError instanceof Error ? fetchError.message : 'Chargement impossible' });
        }
      });
    return () => controller.abort();
  }, [url, refreshKey]);

  // Le routeur réutilise la même instance de RemotePage d'une route à l'autre : on ignore
  // un résultat qui vient d'une autre URL pour ne jamais afficher les données de la page précédente.
  const current = result?.url === url ? result : null;
  return { data: current?.data ?? null, error: current?.error ?? null };
}

function RemotePage<T>({
  url,
  refreshKey,
  fallback = <p>Chargement...</p>,
  children
}: {
  url: string;
  refreshKey: number;
  fallback?: ReactNode;
  children: (data: T) => ReactNode;
}) {
  const { data, error } = useFetchJson<T>(url, refreshKey);

  if (data) {
    return <>{children(data)}</>;
  }
  return error ? <p className="ops-inline-error">{error}</p> : <>{fallback}</>;
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

function formatRecordId(record: RecordRow, index: number) {
  return record.team.slice(0, 3).toUpperCase() + '-' + String(index + 1204).padStart(4, '0');
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

function statusInfo(status: string) {
  return STATUS_META[status] ?? { label: status, tone: 'neutral' };
}

function teamLabel(team: string) {
  return TEAM_LABELS[team] ?? team;
}

function toStatusSummary(statusCounts: Record<string, number>): StatusSnapshot[] {
  return Object.keys(STATUS_META).map((key) => ({
    key,
    label: STATUS_META[key].label,
    tone: STATUS_META[key].tone,
    count: statusCounts[key] ?? 0
  }));
}

function toTeamSnapshots(teams: TeamStats[]): TeamSnapshot[] {
  return teams.map((team) => ({ ...team, label: teamLabel(team.key) }));
}

function LoginPage({ onAuthenticate }: { onAuthenticate: (token: string) => void }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    setPending(true);
    setError(null);

    try {
      const session = await fetchJson<{ token: string }>('/api/session', { method: 'POST' });
      window.localStorage.setItem('ops-session', session.token);
      onAuthenticate(session.token);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Connexion impossible');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="ops-login-shell">
      <section className="ops-login-card">
        <p className="ops-eyebrow">Poste de supervision</p>
        <h1>NorthStar Desk</h1>
        <p>
          Un cockpit pour suivre les files, arbitrages et signaux faibles sur l'ensemble des flux metier.
        </p>
        <div className="ops-chip-row">
          <span>Flux centralises</span>
          <span>Journal live</span>
          <span>Supervision continue</span>
        </div>
        <button type="button" onClick={handleLogin} disabled={pending}>
          {pending ? 'Connexion en cours...' : 'Ouvrir le cockpit'}
        </button>
        {error ? <p className="ops-inline-error">{error}</p> : null}
      </section>
    </main>
  );
}

function Sidebar({ summary, statusSummary, loadDataFunction }: { summary: SummaryCard[]; statusSummary: StatusSnapshot[]; loadDataFunction: () => void }) {
  return (
    <aside className="ops-sidebar">
      <div className="ops-sidebar-block">
        <p className="ops-eyebrow">Pilotage</p>
        <strong>NorthStar Desk</strong>
        <p className="ops-sidebar-copy">Centre de controle pour les arbitrages quotidiens et le suivi des files actives.</p>
      </div>

      <nav className="ops-nav">
        <NavLink to="/" end>
          Vue generale
        </NavLink>
        <NavLink to="/table">File active</NavLink>
        <NavLink to="/analytics">Analyse</NavLink>
        <NavLink to="/settings">Reglages</NavLink>
      </nav>

      <button type="button" className="ops-nav-cta" onClick={loadDataFunction}>
        Actualiser les données
      </button>

      <div className="ops-sidebar-block">
        <p className="ops-eyebrow">Repere rapide</p>
        <div className="ops-sidebar-metrics">
          {summary.slice(0, 3).map((item) => (
            <article key={item.label} className="ops-sidebar-card">
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </article>
          ))}
        </div>
      </div>

      <div className="ops-sidebar-block">
        <p className="ops-eyebrow">Etat des files</p>
        <div className="ops-status-stack">
          {statusSummary.map((item) => (
            <div key={item.key} className="ops-status-row">
              <span className={'ops-status-pill ' + item.tone}>{item.label}</span>
              <strong>{item.count}</strong>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

function DashboardPage({
  dashboard,
  statusSummary,
  teamSummary,
  urgentRecords
}: {
  dashboard: DashboardPayload;
  statusSummary: StatusSnapshot[];
  teamSummary: TeamSnapshot[];
  urgentRecords: RecordRow[];
}) {
  return (
    <div className="ops-stack">
      <section className="ops-hero-panel">
        <div>
          <p className="ops-eyebrow">Vue generale</p>
          <h1>Suivi temps reel des operations</h1>
          <p>
            Supervision des demandes, capacite des equipes et signaux a arbitrer dans une seule vue.
          </p>
        </div>
        <div className="ops-generated-at">Actualise le {formatDateTime(dashboard.generatedAt)}</div>
      </section>

      <section className="ops-summary-grid">
        {dashboard.summary.map((item) => (
          <article key={item.label} className="ops-summary-card">
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </article>
        ))}
      </section>

      <section className="ops-main-grid">
        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Cadence</p>
              <h2>Flux surveilles</h2>
            </div>
          </div>
          <div className="ops-chart-grid">
            {dashboard.charts.slice(0, 6).map((chart, index) => (
              <article key={chart.label} className="ops-trend-card">
                <div className="ops-card-header">
                  <h3>{CHART_TITLES[index] ?? chart.label}</h3>
                  <span>{average(chart.points)} pts</span>
                </div>
                <div className="ops-bar-row">
                  {chart.points.slice(-12).map((point, pointIndex) => (
                    <span key={chart.label + '-' + pointIndex} style={{ height: point + '%' }} />
                  ))}
                </div>
              </article>
            ))}
          </div>
        </article>

        <aside className="ops-panel ops-log-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Journal live</p>
              <h2>Derniers evenements</h2>
            </div>
          </div>
          <div className="ops-log-list">
            {dashboard.logs.map((log, index) => (
              <article key={log.message + '-' + index} className="ops-log-entry">
                <div className="ops-card-header">
                  <span className={'ops-status-pill ' + (log.level === 'high' ? 'warning' : 'neutral')}>{log.level}</span>
                  <small>{log.source}</small>
                </div>
                <p>{log.message}</p>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="ops-health-layout">
        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Etat des files</p>
              <h2>Distribution instantanee</h2>
            </div>
          </div>
          <div className="ops-summary-grid compact">
            {statusSummary.map((item) => (
              <article key={item.key} className="ops-summary-card compact">
                <span>{item.label}</span>
                <strong>{item.count}</strong>
              </article>
            ))}
          </div>
          <div className="ops-team-list">
            {teamSummary.map((team) => (
              <div key={team.key} className="ops-team-row">
                <div>
                  <strong>{team.label}</strong>
                  <span>{team.total} dossiers actifs</span>
                </div>
                <div className="ops-team-meta">
                  <span>{team.average} pts</span>
                  <small>{team.warningCount + team.reviewCount} a surveiller</small>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">A arbitrer</p>
              <h2>Points chauds du moment</h2>
            </div>
          </div>
          <div className="ops-watch-list">
            {urgentRecords.map((record, index) => {
              const meta = statusInfo(record.status);
              return (
                <article key={record.id} className="ops-watch-card">
                  <div className="ops-card-header">
                    <strong>{formatRecordId(record, index)}</strong>
                    <span className={'ops-status-pill ' + meta.tone}>{meta.label}</span>
                  </div>
                  <p>{teamLabel(record.team)} · {record.owner}</p>
                  <small>{record.notes.slice(0, 118)}...</small>
                </article>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}

function TablePage({ data, onPageChange }: { data: RecordsPage; onPageChange: (page: number) => void }) {
  const { items: records, total, page, limit } = data;
  const offset = (page - 1) * limit;
  const pageCount = Math.max(Math.ceil(total / limit), 1);
  const [selectedId, setSelectedId] = useState(records[0]?.id ?? '');

  useEffect(() => {
    if (!records.some((record) => record.id === selectedId)) {
      setSelectedId(records[0]?.id ?? '');
    }
  }, [records, selectedId]);

  const selectedIndex = records.findIndex((record) => record.id === selectedId);
  const selectedRecord = selectedIndex >= 0 ? records[selectedIndex] : records[0];

  return (
    <div className="ops-stack">
      <section className="ops-hero-panel compact">
        <div>
          <p className="ops-eyebrow">File active</p>
          <h1>Vue dossier par dossier</h1>
          <p>Selectionnez une ligne pour consulter l'historique, le contexte et le score de suivi associe.</p>
        </div>
      </section>

      <section className="ops-records-grid">
        <article className="ops-panel ops-record-list">
          {records.map((record, index) => {
            const meta = statusInfo(record.status);
            const isSelected = record.id === selectedRecord?.id;
            return (
              <button
                key={record.id}
                type="button"
                className={isSelected ? 'ops-record-button selected' : 'ops-record-button'}
                onClick={() => setSelectedId(record.id)}
              >
                <div className="ops-card-header">
                  <strong>{formatRecordId(record, offset + index)}</strong>
                  <span className={'ops-status-pill ' + meta.tone}>{meta.label}</span>
                </div>
                <div className="ops-record-meta">
                  <span>{teamLabel(record.team)}</span>
                  <span>{record.owner}</span>
                  <span>{formatDateTime(record.createdAt)}</span>
                </div>
                <div className="ops-progress-bar">
                  <span style={{ width: record.score + '%' }} />
                </div>
              </button>
            );
          })}
          <nav className="ops-pagination" aria-label="Pagination des dossiers">
            <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
              Precedent
            </button>
            <span>Page {page} sur {pageCount}</span>
            <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount}>
              Suivant
            </button>
          </nav>
        </article>

        <aside className="ops-panel ops-record-detail">
          {selectedRecord ? (
            <>
              <div className="ops-section-header">
                <div>
                  <p className="ops-eyebrow">Detail</p>
                  <h2>{formatRecordId(selectedRecord, offset + Math.max(selectedIndex, 0))}</h2>
                </div>
                <span className={'ops-status-pill ' + statusInfo(selectedRecord.status).tone}>
                  {statusInfo(selectedRecord.status).label}
                </span>
              </div>

              <div className="ops-detail-grid">
                <article className="ops-detail-card">
                  <span>Equipe</span>
                  <strong>{teamLabel(selectedRecord.team)}</strong>
                </article>
                <article className="ops-detail-card">
                  <span>Referent</span>
                  <strong>{selectedRecord.owner}</strong>
                </article>
                <article className="ops-detail-card">
                  <span>Score de suivi</span>
                  <strong>{selectedRecord.score} pts</strong>
                </article>
                <article className="ops-detail-card">
                  <span>Creation</span>
                  <strong>{formatDateTime(selectedRecord.createdAt)}</strong>
                </article>
              </div>

              <article className="ops-narrative-panel">
                <p className="ops-eyebrow">Contexte</p>
                <p>{selectedRecord.notes}</p>
              </article>

              <article className="ops-narrative-panel">
                <p className="ops-eyebrow">Historique recent</p>
                <div className="ops-history-list">
                  {selectedRecord.history.map((entry) => (
                    <div key={entry.timestamp + entry.message} className="ops-history-row">
                      <strong>{formatDateTime(entry.timestamp)}</strong>
                      <p>{entry.message}</p>
                    </div>
                  ))}
                </div>
              </article>
            </>
          ) : null}
        </aside>
      </section>
    </div>
  );
}

function AnalyticsPage({
  analytics,
  teamSummary,
  urgentRecords
}: {
  analytics: AnalyticsPayload;
  teamSummary: TeamSnapshot[];
  urgentRecords: RecordRow[];
}) {
  return (
    <div className="ops-stack">
      <section className="ops-hero-panel compact">
        <div>
          <p className="ops-eyebrow">Analyse</p>
          <h1>Tendances et niveaux d'attention</h1>
          <p>Lecture croisee des volumes, des equipes les plus sollicitees et des dossiers a arbitrer.</p>
        </div>
      </section>

      <section className="ops-analytics-grid">
        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Equipes</p>
              <h2>Charge moyenne</h2>
            </div>
          </div>
          <div className="ops-ranking-list">
            {teamSummary.map((team) => (
              <div key={team.key} className="ops-ranking-row">
                <div>
                  <strong>{team.label}</strong>
                  <small>{team.total} dossiers</small>
                </div>
                <div className="ops-ranking-bar">
                  <span style={{ width: team.average + '%' }} />
                </div>
                <strong>{team.average}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Signaux</p>
              <h2>Rythmes de flux</h2>
            </div>
          </div>
          <div className="ops-signal-list">
            {analytics.charts.slice(0, 4).map((chart, index) => (
              <div key={chart.label} className="ops-signal-row">
                <div className="ops-card-header">
                  <strong>{CHART_TITLES[index] ?? chart.label}</strong>
                  <span>{average(chart.points)} pts</span>
                </div>
                <div className="ops-mini-bars">
                  {chart.points.slice(-18).map((point, pointIndex) => (
                    <span key={chart.label + '-' + pointIndex} style={{ height: point + '%' }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="ops-main-grid">
        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Resume</p>
              <h2>Indicateurs de supervision</h2>
            </div>
          </div>
          <div className="ops-summary-grid compact">
            {analytics.summary.map((item) => (
              <article key={item.label} className="ops-summary-card compact">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </article>
            ))}
          </div>
        </article>

        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Priorites</p>
              <h2>Dossiers les plus exposes</h2>
            </div>
          </div>
          <div className="ops-watch-list">
            {urgentRecords.map((record, index) => (
              <article key={record.id} className="ops-watch-card compact">
                <div className="ops-card-header">
                  <strong>{formatRecordId(record, index)}</strong>
                  <span>{teamLabel(record.team)}</span>
                </div>
                <small>{record.history.length} evenement(s) · {record.score} pts</small>
              </article>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

function SettingsPage({ settings }: { settings: SettingsPayload }) {
  return (
    <div className="ops-stack">
      <section className="ops-hero-panel compact">
        <div>
          <p className="ops-eyebrow">Reglages</p>
          <h1>Configuration du poste</h1>
          <p>Parametres de rafraichissement et widgets retenus pour les equipes de supervision.</p>
        </div>
      </section>

      <section className="ops-settings-grid">
        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Cadence</p>
              <h2>Parametres clefs</h2>
            </div>
          </div>
          <div className="ops-summary-grid compact">
            <article className="ops-summary-card compact">
              <span>Polling</span>
              <strong>{settings.pollingMs} ms</strong>
            </article>
            <article className="ops-summary-card compact">
              <span>Auto refresh</span>
              <strong>{settings.autoRefresh ? 'Actif' : 'Desactive'}</strong>
            </article>
            <article className="ops-summary-card compact">
              <span>Widgets conserves</span>
              <strong>{settings.retainedWidgets.length}</strong>
            </article>
          </div>
        </article>

        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Widgets</p>
              <h2>Elements affiches</h2>
            </div>
          </div>
          <div className="ops-bullet-stack">
            {settings.retainedWidgets.map((widget) => (
              <div key={widget} className="ops-bullet-row">
                <strong>{widget}</strong>
                <small>Visible dans la colonne de pilotage</small>
              </div>
            ))}
          </div>
        </article>

        <article className="ops-panel">
          <div className="ops-section-header">
            <div>
              <p className="ops-eyebrow">Routines</p>
              <h2>Cadre de supervision</h2>
            </div>
          </div>
          <div className="ops-bullet-stack">
            <div className="ops-bullet-row">
              <strong>Relecture des alertes toutes les 15 minutes</strong>
              <small>Verifier les niveaux warning et review avant la prochaine bascule.</small>
            </div>
            <div className="ops-bullet-row">
              <strong>Partage des arbitrages en fin de cycle</strong>
              <small>Centraliser les decisions pour le tour de table suivant.</small>
            </div>
            <div className="ops-bullet-row">
              <strong>Controle des pics de charge</strong>
              <small>Surveiller les equipes dont la moyenne depasse 70 pts.</small>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}

const RECORDS_PAGE_SIZE = 20;

// L'état de la page vit au-dessus de RemotePage : changer de page change l'URL, donc relance le chargement.
function TableRoute({ refreshKey }: { refreshKey: number }) {
  const [page, setPage] = useState(1);

  return (
    <RemotePage<RecordsPage>
      url={'/api/records?page=' + page + '&limit=' + RECORDS_PAGE_SIZE}
      refreshKey={refreshKey}
    >
      {(data) => <TablePage data={data} onPageChange={setPage} />}
    </RemotePage>
  );
}

function Cockpit({
  dashboard,
  refreshKey,
  onRefresh
}: {
  dashboard: DashboardPayload;
  refreshKey: number;
  onRefresh: () => void;
}) {
  const statusSummary = useMemo(() => toStatusSummary(dashboard.statusCounts), [dashboard.statusCounts]);
  const teamSummary = useMemo(() => toTeamSnapshots(dashboard.teams), [dashboard.teams]);

  return (
    <div className="ops-app">
      <Sidebar summary={dashboard.summary} statusSummary={statusSummary} loadDataFunction={onRefresh} />
      <main className="ops-content">
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                dashboard={dashboard}
                statusSummary={statusSummary}
                teamSummary={teamSummary}
                urgentRecords={dashboard.urgentRecords}
              />
            }
          />
          <Route path="/table" element={<TableRoute refreshKey={refreshKey} />} />
          <Route
            path="/analytics"
            element={
              <RemotePage<AnalyticsPayload> url="/api/analytics" refreshKey={refreshKey}>
                {(analytics) => (
                  <AnalyticsPage
                    analytics={analytics}
                    teamSummary={toTeamSnapshots(analytics.teams)}
                    urgentRecords={analytics.urgentRecords}
                  />
                )}
              </RemotePage>
            }
          />
          <Route
            path="/settings"
            element={
              <RemotePage<SettingsPayload> url="/api/settings" refreshKey={refreshKey}>
                {(settings) => <SettingsPage settings={settings} />}
              </RemotePage>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default function OpsApp() {
  const [sessionToken, setSessionToken] = useState<string | null>(() => window.localStorage.getItem('ops-session'));
  const [refreshKey, setRefreshKey] = useState(0);

  if (!sessionToken) {
    return <LoginPage onAuthenticate={setSessionToken} />;
  }

  // Seul /api/dashboard est chargé pour l'enveloppe (sidebar + vue générale) ; chaque autre page charge sa donnée à la navigation.
  return (
    <RemotePage<DashboardPayload>
      url="/api/dashboard"
      refreshKey={refreshKey}
      fallback={<main className="ops-loading-shell"><p>Chargement du cockpit...</p></main>}
    >
      {(dashboard) => (
        <Cockpit dashboard={dashboard} refreshKey={refreshKey} onRefresh={() => setRefreshKey((key) => key + 1)} />
      )}
    </RemotePage>
  );
}
