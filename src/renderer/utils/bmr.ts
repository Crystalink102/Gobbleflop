// BMR/TDEE calculations using Mifflin-St Jeor formula

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculateBMR(weightKg: number, heightCm: number, ageYears: number, gender: string): number {
  // Mifflin-St Jeor: BMR = (10 * weight) + (6.25 * height) - (5 * age) + s
  const s = gender === 'female' ? -161 : 5;
  return Math.round((10 * weightKg) + (6.25 * heightCm) - (5 * ageYears) + s);
}

export function calculateTDEE(bmr: number, activityLevel: string): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.55;
  return Math.round(bmr * multiplier);
}

export function getCalorieSuggestions(tdee: number) {
  return [
    { label: 'Lose 1 lb/week', calories: tdee - 500 },
    { label: 'Lose 0.5 lb/week', calories: tdee - 250 },
    { label: 'Maintain', calories: tdee },
    { label: 'Gain 0.5 lb/week', calories: tdee + 250 },
    { label: 'Gain 1 lb/week', calories: tdee + 500 },
  ];
}

export function calculateAge(dob: string): number {
  const birth = new Date(dob + 'T00:00:00');
  if (isNaN(birth.getTime())) return 0;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}
