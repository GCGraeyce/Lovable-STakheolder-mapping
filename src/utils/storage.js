// Local storage helper with JSON serialization
const KEYS = {
  MEALS: 'nutritrack_meals',
  EXERCISES: 'nutritrack_exercises',
  WEIGHTS: 'nutritrack_weights',
  GOALS: 'nutritrack_goals',
  FEELINGS: 'nutritrack_feelings',
};

function load(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function addItem(key, item) {
  const items = load(key);
  items.push({ ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
  save(key, items);
  return items;
}

function removeItem(key, id) {
  const items = load(key).filter(item => item.id !== id);
  save(key, items);
  return items;
}

function updateItem(key, id, updates) {
  const items = load(key).map(item =>
    item.id === id ? { ...item, ...updates } : item
  );
  save(key, items);
  return items;
}

// Meals
export function getMeals() { return load(KEYS.MEALS); }
export function addMeal(meal) { return addItem(KEYS.MEALS, meal); }
export function removeMeal(id) { return removeItem(KEYS.MEALS, id); }

// Exercises
export function getExercises() { return load(KEYS.EXERCISES); }
export function addExercise(exercise) { return addItem(KEYS.EXERCISES, exercise); }
export function removeExercise(id) { return removeItem(KEYS.EXERCISES, id); }

// Weights
export function getWeights() { return load(KEYS.WEIGHTS); }
export function addWeight(weight) { return addItem(KEYS.WEIGHTS, weight); }
export function removeWeight(id) { return removeItem(KEYS.WEIGHTS, id); }

// Goals
export function getGoals() { return load(KEYS.GOALS); }
export function addGoal(goal) { return addItem(KEYS.GOALS, goal); }
export function removeGoal(id) { return removeItem(KEYS.GOALS, id); }
export function updateGoal(id, updates) { return updateItem(KEYS.GOALS, id, updates); }

// Feelings
export function getFeelings() { return load(KEYS.FEELINGS); }
export function addFeeling(feeling) { return addItem(KEYS.FEELINGS, feeling); }
export function removeFeeling(id) { return removeItem(KEYS.FEELINGS, id); }
