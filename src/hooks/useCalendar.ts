import { useState, useCallback } from 'react';
import { getDb } from '../db';
import { useUser } from '../context/UserContext';
import { CalendarEvent } from '../types';

export function useCalendar() {
  const { state: { user } } = useUser();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchEvents = useCallback(async (startDate: string, endDate: string) => {
    if (!user?.user_id) return;
    setLoading(true);
    try {
      const db = await getDb();
      const rows = await db.getAllAsync<CalendarEvent>(
        `SELECT * FROM calendar_events 
         WHERE user_id = ? AND scheduled_date BETWEEN ? AND ?
         ORDER BY scheduled_date ASC`,
        [user.user_id, startDate, endDate]
      );
      setEvents(rows);
    } catch (e) {
      console.error('Error fetching calendar events:', e);
    } finally {
      setLoading(false);
    }
  }, [user?.user_id]);

  const addEvent = useCallback(async (event: Omit<CalendarEvent, 'event_id' | 'user_id' | 'created_at'>) => {
    if (!user?.user_id) throw new Error('No user logged in');
    const db = await getDb();
    const result = await db.runAsync(
      `INSERT INTO calendar_events (user_id, routine_id, scheduled_date, event_type, ai_scheduled, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        user.user_id,
        event.routine_id ?? null,
        event.scheduled_date,
        event.event_type,
        event.ai_scheduled ? 1 : 0,
        event.notes ?? null,
      ]
    );
    return result.lastInsertRowId;
  }, [user?.user_id]);

  const deleteEvent = useCallback(async (eventId: number) => {
    const db = await getDb();
    await db.runAsync(
      'DELETE FROM calendar_events WHERE event_id = ?',
      [eventId]
    );
  }, []);

  return { events, loading, fetchEvents, addEvent, deleteEvent };
}
