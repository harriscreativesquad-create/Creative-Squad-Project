import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Cloud,
  DatabaseZap,
  Gauge,
  LineChart,
  PlayCircle,
  RefreshCcw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import './styles.css';

const clients = Array.from({ length: 100 }, (_, index) => {
  const id = index + 1;
  const spend = 2400 + ((id * 347) % 22000);
  const conversions = 18 + ((id * 19) % 230);
  const roas = Number((1.6 + ((id * 13) % 43) / 10).toFixed(1));
  const health = 62 + ((id * 7) % 37);
  const status = health > 86 ? 'Healthy' : health > 74 ? 'Watch' : 'Audit';
  return {
    id,
    name: `Client ${String(id).padStart(3, '0')}`,
    accountId: `ADS-${830000 + id}`,
    spend,
    conversions,
    roas,
    health,
    status,
    lastSync: `${(id % 12) + 1} min ago`,
    auditIssues: status === 'Audit' ? 5 + (id % 6) : status === 'Watch' ? 2 + (id % 3) : id % 2,
  };
});

const auditChecks = [
  'Conversion tracking and enhanced conversions validation',
  'Budget pacing vs monthly target and wasted spend signals',
  'Search terms, negative keyword gaps, and match-type leakage',
  'Landing page score, policy checks, and broken URL detection',
  'Bidding strategy alignment with ROAS / CPA goals',
  'Creative fatigue, asset coverage, and responsive ad strength',
];

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function App() {
  const [query, setQuery] = useState('');
  const [selectedClient, setSelectedClient] = useState(clients[0]);
  const [auditRunning, setAuditRunning] = useState(false);

  const filteredClients = useMemo(
    () => clients.filter((client) => client.name.toLowerCase().includes(query.toLowerCase()) || client.accountId.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  const totals = useMemo(() => ({
    spend: clients.reduce((sum, client) => sum + client.spend, 0),
    conversions: clients.reduce((sum, client) => sum + client.conversions, 0),
    averageRoas: (clients.reduce((sum, client) => sum + client.roas, 0) / clients.length).toFixed(1),
    auditsNeeded: clients.filter((client) => client.status === 'Audit').length,
  }), []);

  const runAudit = () => {
    setAuditRunning(true);
    window.setTimeout(() => setAuditRunning(false), 1400);
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><BarChart3 /><span>Ads Command CRM</span></div>
        <nav>
          <a className="active"><Activity /> Live Tracking</a>
          <a><Users /> 100 Clients</a>
          <a><ShieldCheck /> Audit Center</a>
          <a><DatabaseZap /> Windsor.ai Data</a>
          <a><Cloud /> Vercel Deploy</a>
        </nav>
        <div className="integration-card">
          <p>Data pipeline</p>
          <strong>Windsor.ai → CRM → Vercel</strong>
          <small>Connect Google Ads, GA4, Sheets, and Looker-ready exports using Windsor API keys.</small>
        </div>
      </aside>

      <section className="dashboard">
        <header className="hero">
          <div>
            <p className="eyebrow">Replit-designed · Vercel-ready · Windsor.ai sourced</p>
            <h1>Google Ads CRM for live tracking, reporting, and automated audits.</h1>
            <p>Monitor 100 client accounts, surface urgent Google Ads performance issues, and prepare executive-ready reports from one command center.</p>
          </div>
          <button className="primary-button" onClick={runAudit}><PlayCircle /> {auditRunning ? 'Running audit...' : 'Run full audit'}</button>
        </header>

        <section className="metrics-grid">
          <Metric icon={<Users />} label="Client capacity" value="100" helper="Active Google Ads accounts" />
          <Metric icon={<Gauge />} label="Live spend" value={formatCurrency(totals.spend)} helper="Synced from Windsor.ai" />
          <Metric icon={<CheckCircle2 />} label="Conversions" value={totals.conversions.toLocaleString()} helper="Last 30 days" />
          <Metric icon={<AlertTriangle />} label="Audits needed" value={totals.auditsNeeded} helper="Priority accounts" />
        </section>

        <section className="content-grid">
          <div className="panel client-panel">
            <div className="panel-heading"><h2>Client command list</h2><span>{filteredClients.length} shown</span></div>
            <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search client or Ads ID" /></label>
            <div className="client-list">
              {filteredClients.map((client) => (
                <button key={client.id} className={selectedClient.id === client.id ? 'client-row selected' : 'client-row'} onClick={() => setSelectedClient(client)}>
                  <span><strong>{client.name}</strong><small>{client.accountId} · synced {client.lastSync}</small></span>
                  <em className={client.status.toLowerCase()}>{client.status}</em>
                </button>
              ))}
            </div>
          </div>

          <div className="panel detail-panel">
            <div className="panel-heading"><h2>{selectedClient.name}</h2><span>{selectedClient.accountId}</span></div>
            <div className="score-card"><div><p>Account health</p><strong>{selectedClient.health}%</strong></div><div className="score-ring" style={{ '--score': `${selectedClient.health}%` }} /></div>
            <div className="mini-grid">
              <Metric icon={<Gauge />} label="Spend" value={formatCurrency(selectedClient.spend)} helper="MTD" />
              <Metric icon={<LineChart />} label="ROAS" value={`${selectedClient.roas}x`} helper="Blended" />
              <Metric icon={<CheckCircle2 />} label="Conversions" value={selectedClient.conversions} helper="Tracked" />
            </div>
            <h3>Audit automation</h3>
            <ul className="audit-list">
              {auditChecks.map((check, index) => <li key={check}><span>{index + 1}</span>{check}</li>)}
            </ul>
          </div>
        </section>
      </section>
    </main>
  );
}

function Metric({ icon, label, value, helper }) {
  return <article className="metric-card"><div>{icon}</div><p>{label}</p><strong>{value}</strong><small>{helper}</small></article>;
}

createRoot(document.getElementById('root')).render(<App />);
