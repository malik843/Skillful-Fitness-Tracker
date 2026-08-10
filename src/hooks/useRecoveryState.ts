import { useState, useEffect } from 'react';
import { getDb } from '../db';
import { useUser } from '../context/UserContext';
import { getRecoveryState, MuscleRecoveryState } from '../utils/recoveryEngine';

const ALL_BODY_PARTS = [
  'chest', 'back', 'shoulders', 'upper arms',
  'lower arms', 'upper legs', 'lower legs', 'waist', 'cardio',
];

export function useRecoveryState() {
  const { state: { user } } = useUser();
  const [recoveryStates, setRecoveryStates] = useState<MuscleRecoveryState[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecoveryStates = async () => {
    if (!user?.user_id) return;
    setLoading(true);
    try {
      const db = await getDb();
      const states: MuscleRecoveryState[] = [];
      for (const bodyPart of ALL_BODY_PARTS) {
        // Query the last completed workout log detail for this body part
        const lastTrained = await db.getFirstAsync<{ date: string }>(
          `SELECT wl.date FROM log_details ld
           JOIN exercises e ON ld.exercise_id = e.exercise_id
           JOIN workout_logs wl ON ld.log_id = wl.log_id
           WHERE wl.user_id = ? AND e.body_part = ? AND wl.status = 'completed'
           ORDER BY wl.date DESC LIMIT 1`,
          [user.user_id, bodyPart]
        );
        states.push(getRecoveryState(bodyPart, lastTrained?.date ?? null));
      }
      setRecoveryStates(states);
    } catch (e) {
      console.error('Error fetching recovery states:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecoveryStates();
  }, [user?.user_id]);

  return { recoveryStates, loading, refresh: fetchRecoveryStates };
}
