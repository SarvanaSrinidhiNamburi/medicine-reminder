export const StorageKeys = {
  MEDICATIONS: "medreminder_medications",
  LOGS: "medreminder_logs",
};

export const isLocalStorageAvailable = () => {
  try {
    const test = "__localStorage_test__";
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    console.error("localStorage is not available:", e);
    return false;
  }
};

// Save medications
export const saveMedications = (medications) => {
  try {
    if (!isLocalStorageAvailable()) {
      console.error("localStorage is not available");
      return false;
    }

    const jsonString = JSON.stringify(medications);
    localStorage.setItem(StorageKeys.MEDICATIONS, jsonString);

    // Verify it was saved
    const saved = localStorage.getItem(StorageKeys.MEDICATIONS);
    console.log("✅ Medications saved:", medications.length, "items");
    console.log("📦 Storage size:", jsonString.length, "characters");

    return saved === jsonString;
  } catch (error) {
    console.error("❌ Error saving medications:", error);

    if (error.name === "QuotaExceededError") {
      alert("Storage quota exceeded! Try removing some old data.");
    }

    return false;
  }
};

// Load medications
export const loadMedications = () => {
  try {
    if (!isLocalStorageAvailable()) {
      console.warn("localStorage is not available, returning empty array");
      return [];
    }

    const data = localStorage.getItem(StorageKeys.MEDICATIONS);

    if (!data) {
      console.log("ℹ️ No medications found in storage");
      return [];
    }

    const parsed = JSON.parse(data);
    console.log("✅ Medications loaded:", parsed.length, "items");
    return parsed;
  } catch (error) {
    console.error("❌ Error loading medications:", error);
    return [];
  }
};

// Save logs
export const saveLogs = (logs) => {
  try {
    if (!isLocalStorageAvailable()) {
      console.error("localStorage is not available");
      return false;
    }

    const jsonString = JSON.stringify(logs);
    localStorage.setItem(StorageKeys.LOGS, jsonString);

    // Verify it was saved
    const saved = localStorage.getItem(StorageKeys.LOGS);
    console.log("✅ Logs saved:", logs.length, "items");

    return saved === jsonString;
  } catch (error) {
    console.error("❌ Error saving logs:", error);

    if (error.name === "QuotaExceededError") {
      alert("Storage quota exceeded! Try clearing old logs.");
    }

    return false;
  }
};

// Load logs
export const loadLogs = () => {
  try {
    if (!isLocalStorageAvailable()) {
      console.warn("localStorage is not available, returning empty array");
      return [];
    }

    const data = localStorage.getItem(StorageKeys.LOGS);

    if (!data) {
      console.log("ℹ️ No logs found in storage");
      return [];
    }

    const parsed = JSON.parse(data);
    console.log("✅ Logs loaded:", parsed.length, "items");
    return parsed;
  } catch (error) {
    console.error("❌ Error loading logs:", error);
    return [];
  }
};

// Clear all data
export const clearAllData = () => {
  try {
    localStorage.removeItem(StorageKeys.MEDICATIONS);
    localStorage.removeItem(StorageKeys.LOGS);
    console.log("✅ All data cleared");
    return true;
  } catch (error) {
    console.error("❌ Error clearing data:", error);
    return false;
  }
};

export const getStorageInfo = () => {
  try {
    const medications = localStorage.getItem(StorageKeys.MEDICATIONS);
    const logs = localStorage.getItem(StorageKeys.LOGS);

    return {
      available: isLocalStorageAvailable(),
      medicationsSize: medications ? medications.length : 0,
      logsSize: logs ? logs.length : 0,
      totalSize: (medications?.length || 0) + (logs?.length || 0),
      medicationsCount: medications ? JSON.parse(medications).length : 0,
      logsCount: logs ? JSON.parse(logs).length : 0,
    };
  } catch (error) {
    console.error("Error getting storage info:", error);
    return null;
  }
};

// Export data as JSON (for backup)
export const exportData = () => {
  try {
    const medications = loadMedications();
    const logs = loadLogs();

    const exportObj = {
      medications,
      logs,
      exportDate: new Date().toISOString(),
      version: "1.0",
    };

    const dataStr = JSON.stringify(exportObj, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `medreminder-backup-${Date.now()}.json`;
    link.click();

    URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    console.error("Error exporting data:", error);
    return false;
  }
};

// Import data from JSON (restore backup)
export const importData = (jsonString) => {
  try {
    const data = JSON.parse(jsonString);

    if (data.medications) {
      saveMedications(data.medications);
    }

    if (data.logs) {
      saveLogs(data.logs);
    }

    return true;
  } catch (error) {
    console.error("Error importing data:", error);
    return false;
  }
};
