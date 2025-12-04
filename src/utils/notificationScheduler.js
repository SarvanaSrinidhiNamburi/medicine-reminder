import { notifyMedicationReminder } from "./notificationUtils";

let scheduledNotifications = [];
let onNotificationTrigger = null;

export const setNotificationTriggerCallback = (callback) => {
  onNotificationTrigger = callback;
};

export const playNotificationSound = () => {
  try {
    const audioContext = new (window.AudioContext ||
      window.webkitAudioContext)();

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      400,
      audioContext.currentTime + 0.1
    );

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.5
    );

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);

    setTimeout(() => {
      const oscillator2 = audioContext.createOscillator();
      const gainNode2 = audioContext.createGain();

      oscillator2.connect(gainNode2);
      gainNode2.connect(audioContext.destination);

      oscillator2.type = "sine";
      oscillator2.frequency.setValueAtTime(600, audioContext.currentTime);
      oscillator2.frequency.exponentialRampToValueAtTime(
        300,
        audioContext.currentTime + 0.1
      );

      gainNode2.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode2.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.5
      );

      oscillator2.start(audioContext.currentTime);
      oscillator2.stop(audioContext.currentTime + 0.5);
    }, 200);
  } catch (error) {
    console.error("Error playing notification sound:", error);
  }
};

const getMillisecondsUntilTime = (timeString) => {
  const [hours, minutes] = timeString.split(":").map(Number);
  const now = new Date();
  const targetTime = new Date();

  targetTime.setHours(hours, minutes, 0, 0);

  if (targetTime <= now) {
    targetTime.setDate(targetTime.getDate() + 1);
  }

  return targetTime - now;
};

const scheduleSingleNotification = (medication, time) => {
  const msUntilNotification = getMillisecondsUntilTime(time);

  if (msUntilNotification > 24 * 60 * 60 * 1000) {
    return null;
  }

  console.log(
    `⏰ Scheduling notification for ${
      medication.name
    } at ${time} (in ${Math.round(msUntilNotification / 1000 / 60)} minutes)`
  );

  const timerId = setTimeout(() => {
    console.log(`🔔 Notification triggered for ${medication.name}`);

    notifyMedicationReminder(medication.name, time);

    playNotificationSound();

    if (onNotificationTrigger) {
      onNotificationTrigger({
        id: medication.id,
        name: medication.name,
        dosage: medication.dosage,
        time: time,
        notes: medication.notes,
        image: medication.image,
        scheduledTime: time,
      });
    }

    const newTimer = scheduleSingleNotification(medication, time);
    if (newTimer) {
      const index = scheduledNotifications.findIndex(
        (n) => n.medicationId === medication.id && n.time === time
      );
      if (index !== -1) {
        scheduledNotifications[index] = newTimer;
      }
    }
  }, msUntilNotification);

  return {
    medicationId: medication.id,
    medicationName: medication.name,
    time,
    timerId,
    scheduledFor: new Date(Date.now() + msUntilNotification).toISOString(),
  };
};

export const scheduleAllNotifications = (medications) => {
  console.log("📅 Scheduling notifications for all medications...");

  clearAllNotifications();

  medications.forEach((medication) => {
    medication.times.forEach((time) => {
      const notification = scheduleSingleNotification(medication, time);
      if (notification) {
        scheduledNotifications.push(notification);
      }
    });
  });

  console.log(`✅ Scheduled ${scheduledNotifications.length} notifications`);
  return scheduledNotifications.length;
};

export const clearAllNotifications = () => {
  console.log("🗑️ Clearing all scheduled notifications");

  scheduledNotifications.forEach((notification) => {
    clearTimeout(notification.timerId);
  });

  scheduledNotifications = [];
};

export const getScheduledNotifications = () => {
  return scheduledNotifications.map((n) => ({
    medicationName: n.medicationName,
    time: n.time,
    scheduledFor: n.scheduledFor,
  }));
};

export const cancelMedicationNotifications = (medicationId) => {
  console.log(`🗑️ Cancelling notifications for medication ${medicationId}`);

  const toRemove = scheduledNotifications.filter(
    (n) => n.medicationId === medicationId
  );

  toRemove.forEach((notification) => {
    clearTimeout(notification.timerId);
  });

  scheduledNotifications = scheduledNotifications.filter(
    (n) => n.medicationId !== medicationId
  );

  console.log(`✅ Cancelled ${toRemove.length} notifications`);
};

export const rescheduleMedicationNotifications = (medication) => {
  console.log(`♻️ Rescheduling notifications for ${medication.name}`);

  cancelMedicationNotifications(medication.id);

  medication.times.forEach((time) => {
    const notification = scheduleSingleNotification(medication, time);
    if (notification) {
      scheduledNotifications.push(notification);
    }
  });
};

export const testNotification = (medication = null) => {
  console.log("🧪 Testing notification...");

  const testMed = medication || {
    id: "test",
    name: "Test Medication",
    dosage: "100mg",
    time: new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    notes: "This is a test notification",
    image: null,
  };

  notifyMedicationReminder(testMed.name, testMed.time);
  playNotificationSound();

  if (onNotificationTrigger) {
    onNotificationTrigger(testMed);
  }
};
