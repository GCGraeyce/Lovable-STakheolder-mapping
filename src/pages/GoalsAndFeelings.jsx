import { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { useGoals, useFeelings } from '../hooks/useData';
import { today, formatDate, FEELING_OPTIONS } from '../utils/helpers';

const GOAL_CATEGORIES = ['Weight', 'Nutrition', 'Exercise', 'General'];

export default function GoalsAndFeelings() {
  const { goals, addGoal, removeGoal, updateGoal } = useGoals();
  const { feelings, addFeeling, removeFeeling } = useFeelings();

  const [goalForm, setGoalForm] = useState({
    title: '', target: '', current: '', category: 'Weight', unit: 'lbs',
  });
  const [feelingForm, setFeelingForm] = useState({
    feeling: '', note: '', date: today(),
  });

  const handleAddGoal = (e) => {
    e.preventDefault();
    if (!goalForm.title) return;
    addGoal({ ...goalForm, current: Number(goalForm.current) || 0, target: Number(goalForm.target) || 0 });
    setGoalForm({ title: '', target: '', current: '', category: 'Weight', unit: 'lbs' });
  };

  const handleAddFeeling = (e) => {
    e.preventDefault();
    const selected = FEELING_OPTIONS.find(f => f.value === feelingForm.feeling);
    if (!selected) return;
    addFeeling({
      ...selected,
      note: feelingForm.note,
      date: feelingForm.date,
    });
    setFeelingForm({ feeling: '', note: '', date: today() });
  };

  const handleUpdateProgress = (goal, newCurrent) => {
    updateGoal(goal.id, { current: Number(newCurrent) });
  };

  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  const sortedFeelings = [...feelings].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div className="page-header">
        <h1>Goals & Feelings</h1>
        <p>Set targets and track how you feel</p>
      </div>

      <div className="grid-2">
        {/* Goals section */}
        <div>
          <div className="card">
            <h2>Add a Goal</h2>
            <form onSubmit={handleAddGoal}>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Goal Title</label>
                <input
                  value={goalForm.title}
                  onChange={e => setGoalForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Reach 175 lbs"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={goalForm.category} onChange={e => setGoalForm(f => ({ ...f, category: e.target.value }))}>
                    {GOAL_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <input value={goalForm.unit} onChange={e => setGoalForm(f => ({ ...f, unit: e.target.value }))} placeholder="lbs, min, etc." />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Current</label>
                  <input type="number" step="0.1" value={goalForm.current} onChange={e => setGoalForm(f => ({ ...f, current: e.target.value }))} placeholder="0" />
                </div>
                <div className="form-group">
                  <label>Target</label>
                  <input type="number" step="0.1" value={goalForm.target} onChange={e => setGoalForm(f => ({ ...f, target: e.target.value }))} placeholder="0" />
                </div>
                <button type="submit" className="btn btn-primary"><Plus size={18} /> Add</button>
              </div>
            </form>
          </div>

          {/* Active goals */}
          <div className="card">
            <h2>Active Goals</h2>
            {activeGoals.length === 0 ? (
              <div className="empty-state">No active goals. Set one above!</div>
            ) : (
              activeGoals.map(goal => {
                const progress = goal.target > 0
                  ? Math.min(100, Math.round((goal.current / goal.target) * 100))
                  : 0;
                const barColor = progress >= 100 ? 'var(--green)' : progress >= 50 ? 'var(--primary)' : 'var(--orange)';
                return (
                  <div className="goal-card" key={goal.id}>
                    <div className="goal-header">
                      <div>
                        <div className="goal-title">{goal.title}</div>
                        <div className="goal-target">
                          {goal.current} / {goal.target} {goal.unit} ({progress}%)
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <input
                          type="number"
                          step="0.1"
                          style={{ width: 80, padding: '6px 8px', fontSize: '0.85rem' }}
                          placeholder="Update"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleUpdateProgress(goal, e.target.value);
                              e.target.value = '';
                            }
                          }}
                        />
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => updateGoal(goal.id, { completed: true })}
                          title="Mark complete"
                        >
                          <Check size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => removeGoal(goal.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="progress-bar">
                      <div className="fill" style={{ width: `${progress}%`, background: barColor }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Completed goals */}
          {completedGoals.length > 0 && (
            <div className="card">
              <h2>Completed Goals</h2>
              {completedGoals.map(goal => (
                <div className="goal-card" key={goal.id} style={{ opacity: 0.7 }}>
                  <div className="goal-header">
                    <div>
                      <div className="goal-title" style={{ textDecoration: 'line-through' }}>{goal.title}</div>
                      <div className="goal-target">{goal.target} {goal.unit}</div>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => removeGoal(goal.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="progress-bar">
                    <div className="fill" style={{ width: '100%', background: 'var(--green)' }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Feelings section */}
        <div>
          <div className="card">
            <h2>How Are You Feeling?</h2>
            <form onSubmit={handleAddFeeling}>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Date</label>
                <input type="date" value={feelingForm.date} onChange={e => setFeelingForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div className="feeling-grid" style={{ marginBottom: 12 }}>
                {FEELING_OPTIONS.map(opt => (
                  <button
                    type="button"
                    key={opt.value}
                    className={`feeling-btn ${feelingForm.feeling === opt.value ? 'selected' : ''}`}
                    onClick={() => setFeelingForm(f => ({ ...f, feeling: opt.value }))}
                  >
                    {opt.emoji} {opt.label}
                  </button>
                ))}
              </div>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Notes (optional)</label>
                <textarea
                  value={feelingForm.note}
                  onChange={e => setFeelingForm(f => ({ ...f, note: e.target.value }))}
                  placeholder="How's your energy? Sleep quality? Mood?"
                />
              </div>
              <button type="submit" className="btn btn-accent"><Plus size={18} /> Log Feeling</button>
            </form>
          </div>

          {/* Feeling history */}
          <div className="card">
            <h2>Feeling History</h2>
            {sortedFeelings.length === 0 ? (
              <div className="empty-state">No entries yet. Check in with yourself!</div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Feeling</th>
                    <th>Notes</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {sortedFeelings.slice(0, 30).map(f => (
                    <tr key={f.id}>
                      <td>{formatDate(f.date)}</td>
                      <td>{f.emoji} {f.label}</td>
                      <td style={{ color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {f.note || '--'}
                      </td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => removeFeeling(f.id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
