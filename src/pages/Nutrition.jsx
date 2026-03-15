import { useState } from 'react';
import { Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMeals } from '../hooks/useData';
import {
  today, filterByDate, sumCalories, sumMacros,
  formatDate, MEAL_TYPES,
} from '../utils/helpers';
import { format, addDays, subDays, parseISO } from 'date-fns';

const emptyMeal = { name: '', mealType: 'Breakfast', calories: '', protein: '', carbs: '', fat: '' };

export default function Nutrition() {
  const { meals, addMeal, removeMeal } = useMeals();
  const [selectedDate, setSelectedDate] = useState(today());
  const [form, setForm] = useState({ ...emptyMeal });

  const dayMeals = filterByDate(meals, selectedDate);
  const totalCals = sumCalories(dayMeals);
  const macros = sumMacros(dayMeals);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.calories) return;
    addMeal({ ...form, date: selectedDate });
    setForm({ ...emptyMeal });
  };

  const prevDay = () => setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'));
  const nextDay = () => setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'));

  const mealsByType = MEAL_TYPES.map(type => ({
    type,
    items: dayMeals.filter(m => m.mealType === type),
  }));

  return (
    <div>
      <div className="page-header">
        <h1>Nutrition</h1>
        <p>Track your meals and macros</p>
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
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card calories">
          <div className="stat-label">Calories</div>
          <div className="stat-value">{totalCals}</div>
        </div>
        <div className="stat-card protein">
          <div className="stat-label">Protein</div>
          <div className="stat-value">{macros.protein}g</div>
        </div>
        <div className="stat-card carbs">
          <div className="stat-label">Carbs</div>
          <div className="stat-value">{macros.carbs}g</div>
        </div>
        <div className="stat-card fat">
          <div className="stat-label">Fat</div>
          <div className="stat-value">{macros.fat}g</div>
        </div>
      </div>

      {/* Add meal form */}
      <div className="card">
        <h2>Log a Meal</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label>Food / Meal Name</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Grilled chicken salad"
              />
            </div>
            <div className="form-group">
              <label>Meal Type</label>
              <select value={form.mealType} onChange={e => setForm(f => ({ ...f, mealType: e.target.value }))}>
                {MEAL_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Calories</label>
              <input type="number" value={form.calories} onChange={e => setForm(f => ({ ...f, calories: e.target.value }))} placeholder="kcal" />
            </div>
            <div className="form-group">
              <label>Protein (g)</label>
              <input type="number" value={form.protein} onChange={e => setForm(f => ({ ...f, protein: e.target.value }))} placeholder="g" />
            </div>
            <div className="form-group">
              <label>Carbs (g)</label>
              <input type="number" value={form.carbs} onChange={e => setForm(f => ({ ...f, carbs: e.target.value }))} placeholder="g" />
            </div>
            <div className="form-group">
              <label>Fat (g)</label>
              <input type="number" value={form.fat} onChange={e => setForm(f => ({ ...f, fat: e.target.value }))} placeholder="g" />
            </div>
            <button type="submit" className="btn btn-primary"><Plus size={18} /> Add</button>
          </div>
        </form>
      </div>

      {/* Meals by type */}
      {mealsByType.map(({ type, items }) => (
        items.length > 0 && (
          <div className="card" key={type}>
            <h2>{type}</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Food</th>
                  <th>Calories</th>
                  <th>Protein</th>
                  <th>Carbs</th>
                  <th>Fat</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map(meal => (
                  <tr key={meal.id}>
                    <td>{meal.name}</td>
                    <td>{meal.calories} kcal</td>
                    <td>{meal.protein || 0}g</td>
                    <td>{meal.carbs || 0}g</td>
                    <td>{meal.fat || 0}g</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => removeMeal(meal.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ))}

      {dayMeals.length === 0 && (
        <div className="card">
          <div className="empty-state">No meals logged for this day. Add your first meal above!</div>
        </div>
      )}
    </div>
  );
}
