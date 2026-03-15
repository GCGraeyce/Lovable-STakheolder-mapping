import { useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { useMeals, useExercises, useWeights, useFeelings } from '../hooks/useData';
import {
  filterByDate, filterByDateRange, sumCalories, sumMacros,
  sumDuration, sumCaloriesBurned, today, groupByDate, formatShortDate,
} from '../utils/helpers';

const RANGES = [
  { label: '7d', days: 7 },
  { label: '14d', days: 14 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
];

const MACRO_COLORS = ['#22d3ee', '#facc15', '#f472b6'];

export default function Dashboard() {
  const { meals } = useMeals();
  const { exercises } = useExercises();
  const { weights } = useWeights();
  const { feelings } = useFeelings();
  const [range, setRange] = useState(30);

  const todayMeals = filterByDate(meals, today());
  const todayExercises = filterByDate(exercises, today());
  const todayCals = sumCalories(todayMeals);
  const todayMacros = sumMacros(todayMeals);
  const todayDuration = sumDuration(todayExercises);
  const todayBurned = sumCaloriesBurned(todayExercises);

  const latestWeight = useMemo(() => {
    const sorted = [...weights].sort((a, b) => b.date.localeCompare(a.date));
    return sorted[0]?.weight || '--';
  }, [weights]);

  // Calorie trend
  const calorieTrend = useMemo(() => {
    const rangedMeals = filterByDateRange(meals, range);
    const grouped = groupByDate(rangedMeals);
    return Object.entries(grouped)
      .map(([date, items]) => ({
        date: formatShortDate(date),
        calories: sumCalories(items),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [meals, range]);

  // Weight trend
  const weightTrend = useMemo(() => {
    return filterByDateRange(weights, range)
      .map(w => ({ date: formatShortDate(w.date), weight: Number(w.weight) }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [weights, range]);

  // Exercise trend
  const exerciseTrend = useMemo(() => {
    const ranged = filterByDateRange(exercises, range);
    const grouped = groupByDate(ranged);
    return Object.entries(grouped)
      .map(([date, items]) => ({
        date: formatShortDate(date),
        duration: sumDuration(items),
        burned: sumCaloriesBurned(items),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [exercises, range]);

  // Today's macros pie
  const macroPie = [
    { name: 'Protein', value: todayMacros.protein },
    { name: 'Carbs', value: todayMacros.carbs },
    { name: 'Fat', value: todayMacros.fat },
  ].filter(m => m.value > 0);

  // Today's feeling
  const todayFeeling = useMemo(() => {
    const f = filterByDate(feelings, today());
    return f.length > 0 ? f[f.length - 1] : null;
  }, [feelings]);

  const chartTooltipStyle = {
    contentStyle: { background: '#1e293b', border: '1px solid #475569', borderRadius: 8 },
    labelStyle: { color: '#94a3b8' },
  };

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Your health at a glance</p>
      </div>

      {/* Today's stats */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card calories">
          <div className="stat-label">Today's Calories</div>
          <div className="stat-value">{todayCals}</div>
          <div className="stat-label">kcal consumed</div>
        </div>
        <div className="stat-card protein">
          <div className="stat-label">Protein</div>
          <div className="stat-value">{todayMacros.protein}g</div>
          <div className="stat-label">today</div>
        </div>
        <div className="stat-card weight">
          <div className="stat-label">Current Weight</div>
          <div className="stat-value">{latestWeight}</div>
          <div className="stat-label">lbs</div>
        </div>
        <div className="stat-card exercise">
          <div className="stat-label">Exercise Today</div>
          <div className="stat-value">{todayDuration}</div>
          <div className="stat-label">minutes / {todayBurned} cal burned</div>
        </div>
      </div>

      {/* Range toggle */}
      <div className="range-toggle">
        {RANGES.map(r => (
          <button
            key={r.days}
            className={range === r.days ? 'active' : ''}
            onClick={() => setRange(r.days)}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid-2">
        {/* Calorie Trend */}
        <div className="card">
          <h2>Calorie Trend</h2>
          {calorieTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={calorieTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip {...chartTooltipStyle} />
                <Area type="monotone" dataKey="calories" stroke="#fb923c" fill="#fb923c33" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No calorie data yet. Start logging meals!</div>
          )}
        </div>

        {/* Weight Trend */}
        <div className="card">
          <h2>Weight Trend</h2>
          {weightTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={weightTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip {...chartTooltipStyle} />
                <Line type="monotone" dataKey="weight" stroke="#4ade80" strokeWidth={2} dot={{ fill: '#4ade80' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No weight data yet. Start tracking!</div>
          )}
        </div>

        {/* Exercise Trend */}
        <div className="card">
          <h2>Exercise (Minutes)</h2>
          {exerciseTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={exerciseTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip {...chartTooltipStyle} />
                <Bar dataKey="duration" fill="#a78bfa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No exercise data yet.</div>
          )}
        </div>

        {/* Macros Today */}
        <div className="card">
          <h2>Today's Macros</h2>
          {macroPie.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie data={macroPie} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={70}>
                    {macroPie.map((_, i) => (
                      <Cell key={i} fill={MACRO_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip {...chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div>
                <div style={{ marginBottom: 8 }}><span style={{ color: '#22d3ee' }}>●</span> Protein: {todayMacros.protein}g</div>
                <div style={{ marginBottom: 8 }}><span style={{ color: '#facc15' }}>●</span> Carbs: {todayMacros.carbs}g</div>
                <div><span style={{ color: '#f472b6' }}>●</span> Fat: {todayMacros.fat}g</div>
              </div>
            </div>
          ) : (
            <div className="empty-state">No meals logged today.</div>
          )}
        </div>
      </div>

      {/* Feeling */}
      {todayFeeling && (
        <div className="card" style={{ marginTop: 4 }}>
          <h2>How You Feel Today</h2>
          <div style={{ fontSize: '1.5rem' }}>
            {todayFeeling.emoji} {todayFeeling.label}
            {todayFeeling.note && <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginLeft: 12 }}>— {todayFeeling.note}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
