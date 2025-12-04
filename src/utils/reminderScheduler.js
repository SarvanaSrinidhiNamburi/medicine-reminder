import { notifyMedicationReminder } from "./notificationUtils";

export const scheduleAllReminders = (medications, logs) => {
  if (window.reminderTimeouts) {
    window.reminderTimeouts.forEach((t) => clearTimeout(t));
  }
  window.reminderTimeouts = [];

  const now = new Date();
  const todayStr = now.toDateString();

  medications.forEach((med) => {
    med.times.forEach((time) => {
      const [hours, minutes] = time.split(":").map(Number);
      const reminderTime = new Date();
      reminderTime.setHours(hours, minutes, 0, 0);

      if (reminderTime.toDateString() === todayStr && reminderTime > now) {
        const delay = reminderTime - now;

        const timeoutId = setTimeout(() => {
          const alreadyTaken = logs.some(
            (log) =>
              log.medicationId === med.id &&
              log.scheduledTime === time &&
              new Date(log.loggedAt).toDateString() === todayStr
          );

          if (!alreadyTaken) {
            notifyMedicationReminder(med.name, time);
          }
        }, delay);

        window.reminderTimeouts.push(timeoutId);
      }
    });
  });
};

export const scheduleMidnightMissedCheck = (medications, logs, onLogMissed) => {
  if (window.midnightTimeout) clearTimeout(window.midnightTimeout);

  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);

  const delay = midnight - now;

  window.midnightTimeout = setTimeout(() => {
    const todayStr = new Date().toDateString();

    medications.forEach((med) => {
      med.times.forEach((time) => {
        const alreadyLogged = logs.some(
          (log) =>
            log.medicationId === med.id &&
            log.scheduledTime === time &&
            new Date(log.loggedAt).toDateString() === todayStr
        );

        if (!alreadyLogged) {
          onLogMissed(med.id, time);
        }
      });
    });

    scheduleMidnightMissedCheck(medications, logs, onLogMissed);
  }, delay);
};
