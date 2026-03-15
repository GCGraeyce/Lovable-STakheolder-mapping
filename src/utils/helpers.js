import { format, parseISO, startOfDay, subDays, isWithinInterval } from 'date-fns';

export function today() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function formatDate(dateStr) {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function formatShortDate(dateStr) {
  return format(parseISO(dateStr), 'MMM d');
}

export function filterByDate(items, date) {
  return items.filter(item => item.date === date);
}

export function filterByDateRange(items, days) {
  const end = startOfDay(new Date());
  const start = subDays(end, days);
  return items.filter(item => {
    const d = parseISO(item.date);
    return isWithinInterval(d, { start, end });
  });
}

export function groupByDate(items) {
  const groups = {};
  items.forEach(item => {
    if (!groups[item.date]) groups[item.date] = [];
    groups[item.date].push(item);
  });
  return groups;
}

export function sumCalories(meals) {
  return meals.reduce((sum, m) => sum + (Number(m.calories) || 0), 0);
}

export function sumMacros(meals) {
  return meals.reduce(
    (acc, m) => ({
      protein: acc.protein + (Number(m.protein) || 0),
      carbs: acc.carbs + (Number(m.carbs) || 0),
      fat: acc.fat + (Number(m.fat) || 0),
    }),
    { protein: 0, carbs: 0, fat: 0 }
  );
}

export function sumDuration(exercises) {
  return exercises.reduce((sum, e) => sum + (Number(e.duration) || 0), 0);
}

export function sumCaloriesBurned(exercises) {
  return exercises.reduce((sum, e) => sum + (Number(e.caloriesBurned) || 0), 0);
}

export const EXERCISE_TYPES = ['E-Bike', 'Walking', 'Golf', 'Strength Training'];

export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export const FEELING_OPTIONS = [
  { value: 'great', label: 'Great', emoji: '😄' },
  { value: 'good', label: 'Good', emoji: '🙂' },
  { value: 'okay', label: 'Okay', emoji: '😐' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'poor', label: 'Poor', emoji: '😞' },
];
