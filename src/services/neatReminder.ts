import * as Notifications from 'expo-notifications';

// Configure notification handler — must be called once at app startup
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedules 2 NEAT movement reminders after a vigorous workout.
 * Reminder 1: 3 hours after session end
 * Reminder 2: 6 hours after session end
 *
 * Each reminder suggests a light activity to offset NEAT suppression.
 */
export async function scheduleNEATReminders(sessionEndTime: Date): Promise<void> {
  const hasPermission = await requestNotificationPermission();
  if (!hasPermission) return;

  const reminders = [
    {
      offsetHours: 3,
      title: 'Move a little 🚶',
      body: 'A 10-min walk helps offset post-workout sedentarism. Your body will thank you.',
    },
    {
      offsetHours: 6,
      title: 'Stay active 💡',
      body: 'Light movement now supports your daily calorie burn. Try stretching or a short walk.',
    },
  ];

  for (const reminder of reminders) {
    const triggerTime = new Date(
      sessionEndTime.getTime() + reminder.offsetHours * 60 * 60 * 1000
    );

    // Only schedule if the trigger time is in the future
    if (triggerTime > new Date()) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: reminder.title,
          body: reminder.body,
          data: { type: 'neat_reminder' },
        },
        trigger: {
          type: 'date',
          date: triggerTime,
        } as any,
      });
    }
  }
}

/**
 * Cancels all pending NEAT reminders.
 * Called when user manually marks a rest day or the AI schedules recovery.
 */
export async function cancelNEATReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notif of scheduled) {
    if (notif.content.data?.type === 'neat_reminder') {
      await Notifications.cancelScheduledNotificationAsync(notif.identifier);
    }
  }
}
