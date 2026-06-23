import { Sex } from '../types';

/**
 * Harris-Benedict Basal Metabolic Rate (kcal/day)
 * Male:   88.362 + (13.397 × kg) + (4.799 × cm) − (5.677 × age)
 * Female: 447.593 + (9.247 × kg) + (3.098 × cm) − (4.330 × age)
 */
export function calculateRMR(
  sex: Sex,
  weight_kg: number,
  height_cm: number,
  age: number
): number {
  if (sex === 'male') {
    return 88.362 + (13.397 * weight_kg) + (4.799 * height_cm) - (5.677 * age);
  }
  return 447.593 + (9.247 * weight_kg) + (3.098 * height_cm) - (4.330 * age);
}
