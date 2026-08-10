import { getMuscleColorKey } from './muscleColor';
import { MuscleColorKey } from '../theme/colors';

/**
 * Recovery windows in hours per muscle category.
 * Compound = movements that recruit multiple large muscle groups.
 * Isolation = single-joint movements.
 */
const RECOVERY_HOURS: Record<MuscleColorKey, number> = {
  chest:     72,  // compound pressing
  back:      72,  // compound pulling / deadlift
  legs:      72,  // squats, leg press, hip thrust
  shoulders: 48,  // isolation + overhead pressing
  arms:      48,  // biceps, triceps isolation
  calves:    48,  // isolation
  core:      48,  // abs, obliques
  cardio:    24,  // cardiovascular — recovers fast
  default:   48,
};

export type RecoveryStatus = 'fresh' | 'recovering' | 'ready';

export interface MuscleRecoveryState {
  bodyPart: string;
  colorKey: MuscleColorKey;
  lastTrainedAt: string | null;   // ISO timestamp or null if never trained
  hoursAgo: number | null;
  recoveryWindowHours: number;
  status: RecoveryStatus;
  percentRecovered: number;       // 0–100
}

/**
 * Computes the recovery state for a single muscle group.
 *
 * Status rules:
 *   fresh      → never trained (lastTrainedAt is null)
 *   recovering → trained < recoveryWindow hours ago
 *   ready      → trained >= recoveryWindow hours ago
 */
export function getRecoveryState(
  bodyPart: string,
  lastTrainedAt: string | null
): MuscleRecoveryState {
  const colorKey = getMuscleColorKey(bodyPart);
  const recoveryWindowHours = RECOVERY_HOURS[colorKey];

  if (!lastTrainedAt) {
    return {
      bodyPart,
      colorKey,
      lastTrainedAt: null,
      hoursAgo: null,
      recoveryWindowHours,
      status: 'fresh',
      percentRecovered: 100,
    };
  }

  const lastTrainedMs = new Date(lastTrainedAt).getTime();
  const nowMs = Date.now();
  const hoursAgo = (nowMs - lastTrainedMs) / (1000 * 60 * 60);
  const percentRecovered = Math.min(100, Math.round((hoursAgo / recoveryWindowHours) * 100));
  const status: RecoveryStatus = hoursAgo >= recoveryWindowHours ? 'ready' : 'recovering';

  return {
    bodyPart,
    colorKey,
    lastTrainedAt,
    hoursAgo: Math.round(hoursAgo * 10) / 10,
    recoveryWindowHours,
    status,
    percentRecovered,
  };
}

/**
 * Returns a human-readable recovery label for the UI.
 * e.g. "Ready", "Recovering · 14h left", "Fresh"
 */
export function recoveryLabel(state: MuscleRecoveryState): string {
  if (state.status === 'fresh') return 'Fresh';
  if (state.status === 'ready') return 'Ready';
  const hoursLeft = Math.ceil(
    state.recoveryWindowHours - (state.hoursAgo ?? 0)
  );
  return `Recovering · ${hoursLeft}h left`;
}
