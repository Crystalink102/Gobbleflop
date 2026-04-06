// Unit conversion utilities - everything stored as metric internally

export function kgToLbs(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbsToKg(lbs: number): number {
  return Math.round(lbs / 2.20462 * 10) / 10;
}

export function cmToFeetInches(cm: number): string {
  const totalInches = cm / 2.54;
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round(totalInches % 12);
  if (inches === 12) { feet++; inches = 0; }
  return `${feet}'${inches}"`;
}

export function feetInchesToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54 * 10) / 10;
}

export function kmToMiles(km: number): number {
  return Math.round(km * 0.621371 * 100) / 100;
}

export function milesToKm(miles: number): number {
  return Math.round(miles / 0.621371 * 100) / 100;
}

export function formatWeight(kg: number, unit: string): string {
  return unit === 'imperial' ? `${kgToLbs(kg)} lbs` : `${kg} kg`;
}

export function formatHeight(cm: number, unit: string): string {
  return unit === 'imperial' ? cmToFeetInches(cm) : `${cm} cm`;
}

export function formatNumber(n: number, decimals = 0): string {
  return n.toFixed(decimals);
}

export function formatCalories(cal: number): string {
  return `${Math.round(cal)} cal`;
}
