// Medication data models and business logic

export const createMedication = (
  name,
  dosage,
  frequency,
  times,
  startDate,
  notes = "",
  image = null
) => {
  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name,
    dosage,
    frequency,
    times,
    startDate,
    notes,
    image,
    createdAt: new Date().toISOString(),
    deletedAt: null,
  };
};

export const createLog = (
  medicationId,
  scheduledTime,
  status,
  actualTime = null
) => {
  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    medicationId,
    scheduledTime,
    status,
    actualTime: actualTime || new Date().toISOString(),
    loggedAt: new Date().toISOString(),
  };
};

export const getAdherenceRate = (logs, days = 7) => {
  if (logs.length === 0) return 0;

  const recentLogs = logs.filter((log) => {
    const logDate = new Date(log.loggedAt);
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - days);
    return logDate >= daysAgo;
  });

  if (recentLogs.length === 0) return 0;

  const taken = recentLogs.filter((log) => log.status === "taken").length;
  return Math.round((taken / recentLogs.length) * 100);
};

export const getTodayLogs = (logs) => {
  const today = new Date().toDateString();
  return logs.filter((log) => new Date(log.loggedAt).toDateString() === today);
};

export const findLogForSchedule = (logs, medicationId, timeString) => {
  return logs.find(
    (log) =>
      log.medicationId === medicationId && log.scheduledTime === timeString
  );
};

export const isDuplicateLog = (logs, medicationId, scheduledTime) => {
  const today = new Date().toDateString();

  return logs.some(
    (log) =>
      log.medicationId === medicationId &&
      new Date(log.loggedAt).toDateString() === today &&
      log.scheduledTime === scheduledTime
  );
};

export const getMedicationStats = (logs, medicationId) => {
  const medLogs = logs.filter((log) => log.medicationId === medicationId);

  const taken = medLogs.filter((log) => log.status === "taken").length;
  const missed = medLogs.filter((log) => log.status === "missed").length;
  const skipped = medLogs.filter((log) => log.status === "skipped").length;
  const total = medLogs.length;

  return {
    taken,
    missed,
    skipped,
    total,
    adherenceRate: total > 0 ? Math.round((taken / total) * 100) : 0,
  };
};

// Get overall statistics
export const getOverallStats = (logs) => {
  const taken = logs.filter((log) => log.status === "taken").length;
  const missed = logs.filter((log) => log.status === "missed").length;
  const skipped = logs.filter((log) => log.status === "skipped").length;
  const total = logs.length;

  return {
    taken,
    missed,
    skipped,
    total,
    adherenceRate: total > 0 ? Math.round((taken / total) * 100) : 0,
  };
};

// Get logs by date range
export const getLogsByDateRange = (logs, startDate, endDate) => {
  return logs.filter((log) => {
    const logDate = new Date(log.loggedAt);
    return logDate >= startDate && logDate <= endDate;
  });
};

// Get streak information
export const getStreak = (logs, medicationId = null) => {
  let filteredLogs = medicationId
    ? logs.filter((log) => log.medicationId === medicationId)
    : logs;

  // Sort by date descending
  filteredLogs = filteredLogs.sort(
    (a, b) => new Date(b.loggedAt) - new Date(a.loggedAt)
  );

  let currentStreak = 0;
  let lastDate = null;

  for (const log of filteredLogs) {
    if (log.status !== "taken") continue;

    const logDate = new Date(log.loggedAt).toDateString();

    if (!lastDate) {
      currentStreak = 1;
      lastDate = logDate;
    } else {
      const daysDiff = Math.floor(
        (new Date(lastDate) - new Date(logDate)) / (1000 * 60 * 60 * 24)
      );

      if (daysDiff === 1) {
        currentStreak++;
        lastDate = logDate;
      } else {
        break;
      }
    }
  }

  return currentStreak;
};

// Soft delete medication
export const softDeleteMedication = (medication) => {
  return {
    ...medication,
    deletedAt: new Date().toISOString(),
  };
};

// NEW: Check if medication is deleted
export const isMedicationDeleted = (medication) => {
  return medication.deletedAt !== null;
};

export const shouldPermanentlyDelete = (medication) => {
  if (!medication.deletedAt) return false;

  const deletedDate = new Date(medication.deletedAt);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  return deletedDate < sevenDaysAgo;
};

export const cleanupOldDeletedMedications = (medications) => {
  return medications.filter((med) => !shouldPermanentlyDelete(med));
};

export const getActiveMedications = (medications) => {
  return medications.filter((med) => !isMedicationDeleted(med));
};

export const getDeletedMedications = (medications) => {
  return medications.filter((med) => isMedicationDeleted(med));
};

export const getMedicationById = (medications, id) => {
  return medications.find((med) => med.id === id);
};
