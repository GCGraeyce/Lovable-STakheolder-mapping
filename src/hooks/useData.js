import { useState, useCallback } from 'react';
import * as storage from '../utils/storage';

export function useMeals() {
  const [meals, setMeals] = useState(() => storage.getMeals());
  const add = useCallback((meal) => setMeals(storage.addMeal(meal)), []);
  const remove = useCallback((id) => setMeals(storage.removeMeal(id)), []);
  return { meals, addMeal: add, removeMeal: remove };
}

export function useExercises() {
  const [exercises, setExercises] = useState(() => storage.getExercises());
  const add = useCallback((ex) => setExercises(storage.addExercise(ex)), []);
  const remove = useCallback((id) => setExercises(storage.removeExercise(id)), []);
  return { exercises, addExercise: add, removeExercise: remove };
}

export function useWeights() {
  const [weights, setWeights] = useState(() => storage.getWeights());
  const add = useCallback((w) => setWeights(storage.addWeight(w)), []);
  const remove = useCallback((id) => setWeights(storage.removeWeight(id)), []);
  return { weights, addWeight: add, removeWeight: remove };
}

export function useGoals() {
  const [goals, setGoals] = useState(() => storage.getGoals());
  const add = useCallback((g) => setGoals(storage.addGoal(g)), []);
  const remove = useCallback((id) => setGoals(storage.removeGoal(id)), []);
  const update = useCallback((id, updates) => setGoals(storage.updateGoal(id, updates)), []);
  return { goals, addGoal: add, removeGoal: remove, updateGoal: update };
}

export function useFeelings() {
  const [feelings, setFeelings] = useState(() => storage.getFeelings());
  const add = useCallback((f) => setFeelings(storage.addFeeling(f)), []);
  const remove = useCallback((id) => setFeelings(storage.removeFeeling(id)), []);
  return { feelings, addFeeling: add, removeFeeling: remove };
}
