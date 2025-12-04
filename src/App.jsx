import React, { useState, useEffect } from "react";
import { Calendar, Pill, BarChart3, Bell, BellOff } from "lucide-react";

// Import Components
import Header from "./components/Header";
import StatsCard from "./components/StatsCard";
import AddMedicationForm from "./components/AddMedicationForm";
import TodaySchedule from "./pages/TodaySchedule";
import AllMedications from "./pages/AllMedications";
import History from "./pages/History";
import NotificationModal from "./components/NotificationModal";

// Import Utility Functions
import {
  saveMedications,
  loadMedications,
  saveLogs,
  loadLogs,
  getStorageInfo,
  isLocalStorageAvailable,
} from "./utils/storage";

import { getTodaySchedule } from "./utils/timeUtils";

import {
  createLog,
  getAdherenceRate,
  getTodayLogs,
  isDuplicateLog,
  softDeleteMedication,
  cleanupOldDeletedMedications,
  getActiveMedications,
} from "./utils/medicationUtils";

import {
  requestNotificationPermission,
  isNotificationEnabled,
  notifyMedicationTaken,
} from "./utils/notificationUtils";

import {
  scheduleAllNotifications,
  clearAllNotifications,
  rescheduleMedicationNotifications,
  cancelMedicationNotifications,
  testNotification,
  setNotificationTriggerCallback,
} from "./utils/notificationScheduler";

//  Main app component
function App() {
  const [medications, setMedications] = useState([]);
  const [logs, setLogs] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [activeTab, setActiveTab] = useState("today");
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [scheduledCount, setScheduledCount] = useState(0);
  const [currentNotification, setCurrentNotification] = useState(null);

  useEffect(() => {
    setNotificationTriggerCallback((notification) => {
      setCurrentNotification(notification);
    });
  }, []);

  useEffect(() => {
    console.log("🚀 App mounting - Loading data...");

    if (!isLocalStorageAvailable()) {
      console.error("❌ localStorage is NOT available!");
      alert(
        "Warning: Browser storage is not available. Your data will not persist after refresh."
      );
      setIsLoading(false);
      return;
    }

    console.log("✅ localStorage is available");

    let savedMeds = loadMedications();
    const savedLogs = loadLogs();
    savedMeds = cleanupOldDeletedMedications(savedMeds);

    console.log("📊 Loaded medications:", savedMeds);
    console.log("📊 Loaded logs:", savedLogs);

    setMedications(savedMeds);
    setLogs(savedLogs);

    const notifEnabled = isNotificationEnabled();
    setNotificationsEnabled(notifEnabled);

    if (notifEnabled && savedMeds.length > 0) {
      const activeMeds = getActiveMedications(savedMeds);
      const count = scheduleAllNotifications(activeMeds);
      setScheduledCount(count);
    }

    const storageInfo = getStorageInfo();
    console.log("💾 Storage info:", storageInfo);

    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    console.log("💾 Saving medications...", medications.length, "items");
    const success = saveMedications(medications);
    if (!success) {
      console.error("❌ Failed to save medications!");
    }
  }, [medications, isLoading]);

  useEffect(() => {
    if (isLoading) return;
    console.log("💾 Saving logs...", logs.length, "items");
    const success = saveLogs(logs);
    if (!success) {
      console.error("❌ Failed to save logs!");
    }
  }, [logs, isLoading]);

  useEffect(() => {
    if (isLoading || !notificationsEnabled) return;
    console.log("🔄 Medications changed, rescheduling notifications...");
    const activeMeds = getActiveMedications(medications);
    const count = scheduleAllNotifications(activeMeds);
    setScheduledCount(count);
  }, [medications, notificationsEnabled, isLoading]);

  useEffect(() => {
    const cleanupInterval = setInterval(() => {
      setMedications((prev) => {
        const cleaned = cleanupOldDeletedMedications(prev);
        if (cleaned.length !== prev.length) {
          console.log(
            `🧹 Cleaned up ${
              prev.length - cleaned.length
            } old deleted medications`
          );
        }
        return cleaned;
      });
    }, 60 * 60 * 1000);

    return () => clearInterval(cleanupInterval);
  }, []);

  useEffect(() => {
    return () => {
      console.log("🧹 Cleaning up notifications on unmount");
      clearAllNotifications();
    };
  }, []);

  useEffect(() => {
    const activeMeds = getActiveMedications(medications);
    console.log(
      "📊 Current state - Active Medications:",
      activeMeds.length,
      "Total:",
      medications.length,
      "Logs:",
      logs.length
    );
  }, [medications, logs]);

  const handleEnableNotifications = async () => {
    console.log("🔔 Requesting notification permission...");

    // Check if notifications are supported
    if (!("Notification" in window)) {
      alert("❌ Your browser doesn't support notifications.");
      return;
    }

    try {
      const enabled = await requestNotificationPermission();
      console.log("🔔 Notification permission result:", enabled);

      setNotificationsEnabled(enabled);

      if (enabled) {
        const activeMeds = getActiveMedications(medications);
        const count = scheduleAllNotifications(activeMeds);
        setScheduledCount(count);

        alert(`✅ Notifications enabled! ${count} reminders scheduled.`);

        // Test notification after 2 seconds
        setTimeout(() => {
          const firstMed = activeMeds[0];
          if (firstMed) {
            console.log("🧪 Sending test notification...");
            testNotification(firstMed);
          }
        }, 2000);
      } else {
        alert(
          "❌ Notification permission denied.\n\nTo enable notifications:\n" +
            "1. Tap the lock/info icon in your browser's address bar\n" +
            "2. Find 'Notifications' permission\n" +
            "3. Change it to 'Allow'\n" +
            "4. Reload the page and try again"
        );
      }
    } catch (error) {
      console.error("❌ Error requesting notification permission:", error);
      alert("Failed to enable notifications. Please try again.");
    }
  };

  const handleDisableNotifications = () => {
    clearAllNotifications();
    setNotificationsEnabled(false);
    setScheduledCount(0);
    alert("🔕 Notifications disabled. You will not receive reminders.");
  };

  const handleNotificationTaken = () => {
    if (currentNotification) {
      handleLogMedication(
        currentNotification.id,
        currentNotification.scheduledTime,
        "taken"
      );
    }
    setCurrentNotification(null);
  };

  const handleNotificationDismiss = () => {
    setCurrentNotification(null);
  };

  const handleAddOrUpdateMedication = (medication) => {
    console.log("➕ Adding/Updating medication:", medication);

    if (editingMed) {
      setMedications((prev) => {
        const updated = prev.map((med) =>
          med.id === medication.id ? medication : med
        );
        console.log("✏️ Updated medications list:", updated);
        return updated;
      });

      if (notificationsEnabled) {
        rescheduleMedicationNotifications(medication);
      }

      setEditingMed(null);
    } else {
      setMedications((prev) => {
        const updated = [...prev, medication];
        console.log("➕ New medications list:", updated);
        return updated;
      });
    }

    setShowAddForm(false);
  };

  const handleDeleteMedication = (id) => {
    const medication = medications.find((m) => m.id === id);
    const confirmed = window.confirm(
      `Are you sure you want to delete "${medication?.name}"?\n\n` +
        `The medication will be removed from your active list, but its history will be kept for 7 days.`
    );

    if (confirmed) {
      console.log("🗑️ Soft deleting medication:", id);

      if (notificationsEnabled) {
        cancelMedicationNotifications(id);
      }

      setMedications((prev) =>
        prev.map((med) => (med.id === id ? softDeleteMedication(med) : med))
      );
    }
  };

  const handlePermanentlyDeleteMedication = (id) => {
    const medication = medications.find((m) => m.id === id);
    const confirmed = window.confirm(
      `⚠️ PERMANENT DELETE\n\n` +
        `Are you sure you want to permanently delete "${medication?.name}" and ALL its history?\n\n` +
        `This action cannot be undone!`
    );

    if (confirmed) {
      console.log("🗑️ Permanently deleting medication:", id);

      if (notificationsEnabled) {
        cancelMedicationNotifications(id);
      }

      setMedications((prev) => prev.filter((med) => med.id !== id));
      setLogs((prev) => prev.filter((log) => log.medicationId !== id));
    }
  };

  const handleEditMedication = (medication) => {
    console.log("✏️ Editing medication:", medication);
    setEditingMed(medication);
    setShowAddForm(false);
  };

  const handleLogMedication = (medicationId, scheduledTime, status) => {
    if (isDuplicateLog(logs, medicationId, scheduledTime)) {
      alert("⚠️ This dose has already been logged today!");
      return;
    }

    const log = createLog(medicationId, scheduledTime, status);
    console.log("📝 Creating log:", log);

    setLogs((prev) => [...prev, log]);

    if (notificationsEnabled && status === "taken") {
      const medication = medications.find((m) => m.id === medicationId);
      if (medication) {
        notifyMedicationTaken(medication.name);
      }
    }
  };

  const handleShowAddForm = () => {
    setShowAddForm(!showAddForm);
    setEditingMed(null);
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingMed(null);
  };

  const activeMedications = getActiveMedications(medications);
  const todaySchedule = getTodaySchedule(activeMedications);
  const adherenceRate = getAdherenceRate(logs);
  const todayLogs = getTodayLogs(logs);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">
            Loading your medications...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-3 sm:p-4">
      <div className="max-w-4xl mx-auto">
        {/* NOTIFICATION MODAL */}
        {currentNotification && (
          <NotificationModal
            notification={currentNotification}
            onDismiss={handleNotificationDismiss}
            onTaken={handleNotificationTaken}
          />
        )}

        {/* Header Section */}
        <Header
          onAddClick={handleShowAddForm}
          notificationsEnabled={notificationsEnabled}
          onEnableNotifications={handleEnableNotifications}
        />

        {/* Notification Status Banner */}
        {notificationsEnabled && scheduledCount > 0 && (
          <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-3 sm:p-4 mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-green-800 text-sm sm:text-base">
                  Notifications Active 🔔
                </p>
                <p className="text-xs sm:text-sm text-green-700">
                  {scheduledCount} reminder{scheduledCount !== 1 ? "s" : ""}{" "}
                  scheduled • Sound enabled
                </p>
              </div>
            </div>
            <button
              onClick={handleDisableNotifications}
              className="text-green-700 hover:text-green-900 text-xs sm:text-sm font-medium flex items-center gap-1 flex-shrink-0"
            >
              <BellOff className="w-4 h-4" />
              <span className="hidden sm:inline">Disable</span>
            </button>
          </div>
        )}

        {/* Statistics Dashboard */}
        <StatsCard
          medications={activeMedications}
          adherenceRate={adherenceRate}
          todayScheduleCount={todaySchedule.length}
        />

        {/* Add or edit medication form */}
        {(showAddForm || editingMed) && (
          <AddMedicationForm
            onAdd={handleAddOrUpdateMedication}
            onCancel={handleCancelForm}
            editMed={editingMed}
          />
        )}

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab("today")}
            className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 rounded-lg transition font-medium text-sm sm:text-base ${
              activeTab === "today"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 inline mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Today</span>
          </button>

          <button
            onClick={() => setActiveTab("all")}
            className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 rounded-lg transition font-medium text-sm sm:text-base ${
              activeTab === "all"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Pill className="w-4 h-4 sm:w-5 sm:h-5 inline mr-1 sm:mr-2" />
            <span className="hidden sm:inline">All Meds</span>
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 rounded-lg transition font-medium text-sm sm:text-base ${
              activeTab === "history"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 inline mr-1 sm:mr-2" />
            <span className="hidden sm:inline">History</span>
          </button>
        </div>

        {activeTab === "today" && (
          <TodaySchedule
            schedule={todaySchedule}
            onLog={handleLogMedication}
            logs={todayLogs}
          />
        )}

        {activeTab === "all" && (
          <AllMedications
            medications={activeMedications}
            onEdit={handleEditMedication}
            onDelete={handleDeleteMedication}
          />
        )}

        {activeTab === "history" && (
          <History
            medications={medications}
            logs={logs}
            onPermanentDelete={handlePermanentlyDeleteMedication}
          />
        )}
      </div>
    </div>
  );
}

export default App;
