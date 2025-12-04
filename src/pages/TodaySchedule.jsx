import React from "react";
import { Calendar, CheckCircle } from "lucide-react";
import ScheduleItem from "../components/ScheduleItem";

const TodaySchedule = ({ schedule, onLog, logs }) => {
  const pendingSchedule = schedule.filter((item) => {
    const log = logs.find(
      (log) =>
        log.medicationId === item.id && log.scheduledTime === item.timeString
    );
    return !log;
  });

  const completedSchedule = schedule.filter((item) => {
    const log = logs.find(
      (log) =>
        log.medicationId === item.id && log.scheduledTime === item.timeString
    );
    return log && log.status === "taken";
  });

  const skippedSchedule = schedule.filter((item) => {
    const log = logs.find(
      (log) =>
        log.medicationId === item.id && log.scheduledTime === item.timeString
    );
    return log && log.status === "skipped";
  });

  if (schedule.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          Today's Schedule
        </h2>
        <div className="text-center py-12 text-gray-500">
          <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No medications scheduled for today</p>
          <p className="text-sm mt-2">Add medications to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      {schedule.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
          <h3 className="text-lg font-bold text-gray-800 mb-3">
            Today's Summary
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {schedule.length}
              </div>
              <div className="text-xs text-gray-600">Total Doses</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {completedSchedule.length}
              </div>
              <div className="text-xs text-gray-600">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {pendingSchedule.length}
              </div>
              <div className="text-xs text-gray-600">Pending</div>
            </div>
          </div>
        </div>
      )}

      {/* Pending Medications */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          Pending Medications
          {pendingSchedule.length > 0 && (
            <span className="text-sm font-normal text-gray-500 ml-2">
              ({pendingSchedule.length} remaining)
            </span>
          )}
        </h2>

        {pendingSchedule.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <p className="text-lg font-semibold text-green-700">
              All Done for Today! 🎉
            </p>
            <p className="text-sm text-gray-600 mt-2">
              You've completed all your scheduled medications
            </p>
          </div>
        ) : (
          <div>
            {pendingSchedule.map((item, idx) => {
              const log = logs.find(
                (log) =>
                  log.medicationId === item.id &&
                  log.scheduledTime === item.timeString
              );

              return (
                <ScheduleItem
                  key={`${item.id}-${item.timeString}-${idx}`}
                  medication={item}
                  onLog={onLog}
                  log={log}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Today */}
      {(completedSchedule.length > 0 || skippedSchedule.length > 0) && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <details className="group">
            <summary className="cursor-pointer list-none">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800">
                  Already Logged Today
                  <span className="text-sm font-normal text-gray-500 ml-2">
                    ({completedSchedule.length + skippedSchedule.length} items)
                  </span>
                </h3>
                <svg
                  className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </summary>

            <div className="mt-4 space-y-3">
              {schedule.map((item, idx) => {
                const log = logs.find(
                  (log) =>
                    log.medicationId === item.id &&
                    log.scheduledTime === item.timeString
                );

                if (!log) return null;

                return (
                  <ScheduleItem
                    key={`logged-${item.id}-${item.timeString}-${idx}`}
                    medication={item}
                    onLog={onLog}
                    log={log}
                  />
                );
              })}
            </div>
          </details>
        </div>
      )}
    </div>
  );
};

export default TodaySchedule;
