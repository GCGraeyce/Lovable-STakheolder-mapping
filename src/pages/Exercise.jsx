import { useState } from 'react';
import { Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useExercises } from '../hooks/useData';
import {
  today, filterByDate, sumDuration, sumCaloriesBurned,
  formatDate, EXERCISE_TYPES,
} from '../utils/helpers';
import { format, addDays, subDays, parseISO } from 'date-fns';

const BADGE_MAP = {
  'E-Bike': 'badge-ebike',
  'Walking': 'badge-walking',
  'Golf': 'badge-golf',
  'Strength Training': 'badge-strength',
};

const emptyExercise = { type: 'E-Bike', duration: '', caloriesBurned: '', notes: '' };

export default function Exercise() {
  const { exercises, addExercise, removeExercise } = useExercises();
  const [selectedDate, setSelectedDate] = useState(today());
  const [form, setForm] = useState({ ...emptyExercise });

  const dayExercises = filterByDate(exercises, selectedDate);
  const totalMin = sumDuration(dayExercises);
  const totalBurned = sumCaloriesBurned(dayExercises);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.duration) return;
    addExercise({ ...form, date: selectedDate });
    setForm({ ...emptyExercise });
  };

  const prevDay = () => setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'));
  const nextDay = () => setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'));

  return (
    <div>
      <div className="page-header">
        <h1>Exercise</h1>
        <p>Track your workouts and activities</p>
      </div>

      {/* Date nav */}
      <div className="date-nav">
        <button onClick={prevDay}><ChevronLeft size={18} /></button>
        <span className="current-date">{formatDate(selectedDate)}</span>
        <button onClick={nextDay}><ChevronRight size={18} /></button>
        {selectedDate !== today() && (
          <button onClick={() => setSelectedDate(today())} style={{ fontSize: '0.85rem' }}>Today</button>
        )}
      </div>

      {/* Daily summary */}
      <div className="grid-2" style={{ marginBottom: 24, maxWidth: 500 }}>
        <div className="stat-card exercise">
          <div className="stat-label">Total Duration</div>
          <div className="stat-value">{totalMin}</div>
          <div className="stat-label">minutes</div>
        </div>
        <div className="stat-card calories">
          <div className="stat-label">Calories Burned</div>
          <div className="stat-value">{totalBurned}</div>
          <div className="stat-label">kcal</div>
        </div>
      </div>

      {/* Add exercise form */}
      <div className="card">
        <h2>Log Exercise</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Activity Type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {EXERCISE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Duration (min)</label>
              <input type="number" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} placeholder="minutes" />
            </div>
            <div className="form-group">
              <label>Calories Burned</label>
              <input type="number" value={form.caloriesBurned} onChange={e => setForm(f => ({ ...f, caloriesBurned: e.target.value }))} placeholder="kcal" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group" style={{ flex: 3 }}>
              <label>Notes (optional)</label>
              <input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="e.g. 10 mile ride, hilly route" />
            </div>
            <button type="submit" className="btn btn-primary"><Plus size={18} /> Add</button>
          </div>
        </form>
      </div>

      {/* Exercise list */}
      {dayExercises.length > 0 ? (
        <div className="card">
          <h2>Today's Activities</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Duration</th>
                <th>Calories Burned</th>
                <th>Notes</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {dayExercises.map(ex => (
                <tr key={ex.id}>
                  <td><span className={`badge ${BADGE_MAP[ex.type] || ''}`}>{ex.type}</span></td>
                  <td>{ex.duration} min</td>
                  <td>{ex.caloriesBurned || '--'} kcal</td>
                  <td style={{ color: 'var(--text-muted)' }}>{ex.notes || '--'}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => removeExercise(ex.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">No exercises logged for this day. Get moving!</div>
        </div>
      )}
    </div>
  );
}
