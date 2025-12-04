export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    console.log("❌ This browser does not support notifications");
    return false;
  }

  console.log("📱 Current permission status:", Notification.permission);

  if (Notification.permission === "granted") {
    console.log("✅ Notification permission already granted");
    return true;
  }

  if (Notification.permission === "denied") {
    console.log("❌ Notification permission was previously denied");
    return false;
  }

  try {
    console.log("🔔 Requesting notification permission...");
    const permission = await Notification.requestPermission();
    console.log("🔔 Permission result:", permission);

    const granted = permission === "granted";

    if (granted) {
      console.log("✅ Notification permission granted!");
      localStorage.setItem("notification_permission", "granted");
    } else {
      console.log("❌ Notification permission denied");
      localStorage.setItem("notification_permission", "denied");
    }

    return granted;
  } catch (error) {
    console.error("❌ Error requesting notification permission:", error);
    return false;
  }
};

export const isNotificationEnabled = () => {
  if (!("Notification" in window)) {
    return false;
  }

  const enabled = Notification.permission === "granted";
  console.log("🔔 Notification enabled status:", enabled);
  return enabled;
};

export const sendNotification = (title, options = {}) => {
  if (!isNotificationEnabled()) {
    console.log("⚠️ Cannot send notification - permission not granted");
    return null;
  }

  try {
    const { actions, ...notificationOptions } = options;

    console.log("📤 Sending notification:", title);

    const notification = new Notification(title, {
      icon: "/favicon.ico",
      badge: "💊",
      requireInteraction: true,
      vibrate: [200, 100, 200],
      ...notificationOptions,
    });

    setTimeout(() => {
      notification.close();
    }, 30000);

    notification.onclick = () => {
      console.log("🖱️ Notification clicked");
      window.focus();
      notification.close();
    };

    return notification;
  } catch (error) {
    console.error("❌ Error sending notification:", error);
    return null;
  }
};

export const notifyMedicationTaken = (medicationName) => {
  sendNotification("Medication Logged ✓", {
    body: `Great job! You've taken ${medicationName}.`,
    icon: "✅",
    tag: "medication-taken",
  });
};

export const notifyMedicationReminder = (medicationName, time) => {
  const notification = sendNotification("⏰ Time for Your Medication!", {
    body: `It's time to take ${medicationName} (${time})`,
    icon: "💊",
    tag: `reminder-${medicationName}-${time}`,
    vibrate: [200, 100, 200, 100, 200],
    silent: false,
  });

  if (notification) {
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }

  return notification;
};

export const testNotificationSystem = () => {
  console.log("🧪 Testing notification system...");

  if (!("Notification" in window)) {
    console.log("❌ Notifications not supported");
    return false;
  }

  console.log("📱 Notification permission:", Notification.permission);

  if (Notification.permission === "granted") {
    sendNotification("Test Notification 🧪", {
      body: "If you see this, notifications are working!",
      tag: "test-notification",
    });
    return true;
  } else {
    console.log("⚠️ Notification permission not granted");
    return false;
  }
};
