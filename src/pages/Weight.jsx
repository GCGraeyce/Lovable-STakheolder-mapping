import { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useWeights } from '../hooks/useData';
import { today, formatDate, formatShortDate, filterByDateRange } from '../utils/helpers';

const RANGES = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: 'All', days: 9999 },
];

export default function Weight() {
  const { weights, addWeight, removeWeight } = useWeights();
  const [form, setForm] = useState({ weight: '', date: today() });
  const [range, setRange] = useState(30);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.weight) return;
    addWeight({ weight: Number(form.weight), date: form.date });
    setForm({ weight: '', date: today() });
  };

  const chartData = useMemo(() => {
    const ranged = range === 9999 ? weights : filterByDateRange(weights, range);
    return ranged
      .map(w => ({ date: formatShortDate(w.date), weight: Number(w.weight), rawDate: w.date }))
      .sort((a, b) => a.rawDate.localeCompare(b.rawDate));
  }, [weights, range]);

  const sortedWeights = useMemo(() => {
    return [...weights].sort((a, b) => b.date.localeCompare(a.date));
  }, [weights]);

  const stats = useMemo(() => {
    if (weights.length === 0) return null;
    const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
    const current = Number(sorted[sorted.length - 1].weight);
    const starting = Number(sorted[0].weight);
    const change = current - starting;
    const min = Math.min(...sorted.map(w => Number(w.weight)));
    const max = Math.max(...sorted.map(w => Number(w.weight)));
    return { current, starting, change, min, max };
  }, [weights]);

  const chartTooltipStyle = {
    contentStyle: { background: '#1e293b', border: '1px solid #475569', borderRadius: 8 },
    labelStyle: { color: '#94a3b8' },
  };

  return (
    <div>
      <div className="page-header">
        <h1>Weight</h1>
        <p>Track your weight over time</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid-4" style={{ marginBottom: 24 }}>
          <div className="stat-card weight">
            <div className="stat-label">Current</div>
            <div className="stat-value">{stats.current}</div>
            <div className="stat-label">lbs</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Starting</div>
            <div className="stat-value" style={{ color: 'var(--text-muted)' }}>{stats.starting}</div>
            <div className="stat-label">lbs</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Change</div>
            <div className="stat-value" style={{ color: stats.change <= 0 ? 'var(--green)' : 'var(--red)' }}>
              {stats.change > 0 ? '+' : ''}{stats.change.toFixed(1)}
            </div>
            <div className="stat-label">lbs</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Range</div>
            <div className="stat-value" style={{ color: 'var(--primary)', fontSize: '1.4rem' }}>
              {stats.min} — {stats.max}
            </div>
            <div className="stat-label">lbs</div>
          </div>
        </div>
      )}

      {/* Add weight */}
      <div className="card">
        <h2>Log Weight</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Weight (lbs)</label>
              <input type="number" step="0.1" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} placeholder="e.g. 185.5" />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-primary"><Plus size={18} /> Log</button>
          </div>
        </form>
      </div>

      {/* Chart */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>Weight Trend</h2>
          <div className="range-toggle" style={{ marginBottom: 0 }}>
            {RANGES.map(r => (
              <button key={r.days} className={range === r.days ? 'active' : ''} onClick={() => setRange(r.days)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} domain={['dataMin - 2', 'dataMax + 2']} />
              <Tooltip {...chartTooltipStyle} />
              <Line type="monotone" dataKey="weight" stroke="#4ade80" strokeWidth={2} dot={{ fill: '#4ade80', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state">Need at least 2 data points for a chart. Keep logging!</div>
        )}
      </div>

      {/* History table */}
      {sortedWeights.length > 0 && (
        <div className="card">
          <h2>History</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Weight</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sortedWeights.slice(0, 20).map(w => (
                <tr key={w.id}>
                  <td>{formatDate(w.date)}</td>
                  <td>{w.weight} lbs</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => removeWeight(w.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
