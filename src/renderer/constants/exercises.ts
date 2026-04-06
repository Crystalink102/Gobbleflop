// Exercise types with MET values for calorie estimation
// MET (Metabolic Equivalent of Task) * weight_kg * hours = calories burned
export const EXERCISE_TYPES = [
  { value: 'running', label: 'Running', icon: '🏃', met: 9.8 },
  { value: 'walking', label: 'Walking', icon: '🚶', met: 3.5 },
  { value: 'cycling', label: 'Cycling', icon: '🚴', met: 7.5 },
  { value: 'swimming', label: 'Swimming', icon: '🏊', met: 8.0 },
  { value: 'strength', label: 'Strength Training', icon: '🏋️', met: 6.0 },
  { value: 'yoga', label: 'Yoga', icon: '🧘', met: 3.0 },
  { value: 'hiit', label: 'HIIT', icon: '⚡', met: 12.0 },
  { value: 'sports', label: 'Sports', icon: '⚽', met: 7.0 },
  { value: 'other', label: 'Other', icon: '💪', met: 5.0 },
] as const;

// Estimate calories burned: MET * weight_kg * (duration_minutes / 60)
export function estimateCalories(exerciseType: string, durationMinutes: number, weightKg: number): number {
  const exercise = EXERCISE_TYPES.find(e => e.value === exerciseType);
  const met = exercise?.met || 5.0;
  return Math.round(met * weightKg * (durationMinutes / 60));
}
