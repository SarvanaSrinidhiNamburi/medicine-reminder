import React, { useState } from "react";
import { BarChart3, TrendingUp, Calendar, Award } from "lucide-react";
import {
  getOverallStats,
  getMedicationStats,
  getStreak,
  getActiveMedications,
} from "../utils/medicationUtils";

const History = ({ medications, logs }) => {
  const [selectedMedId, setSelectedMedId] = useState("all");

  const activeMedications = getActiveMedications(medications);

  const overallStats = getOverallStats(logs);
  const currentStreak = getStreak(logs);

  // Get stats for selected medication
  const selectedStats =
    selectedMedId === "all"
      ? overallStats
      : getMedicationStats(logs, selectedMedId);

  const selectedStreak =
    selectedMedId === "all" ? currentStreak : getStreak(logs, selectedMedId);

  // Calculate weekly stats
  const getWeeklyData = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayLogs = logs.filter((log) => {
        const logDate = new Date(log.loggedAt);
        return logDate >= date && logDate < nextDate;
      });

      const taken = dayLogs.filter((l) => l.status === "taken").length;
      const total = dayLogs.length;

      days.push({
        day: date.toLocaleDateString("en-US", { weekday: "short" }),
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        taken,
        total,
        rate: total > 0 ? Math.round((taken / total) * 100) : 0,
      });
    }
    return days;
  };

  const weeklyData = getWeeklyData();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-blue-600" />
            Medication History & Analytics
          </h2>
        </div>

        {/* Filter - Only show active medications */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            View Statistics For:
          </label>
          <select
            value={selectedMedId}
            onChange={(e) => setSelectedMedId(e.target.value)}
            className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Medications</option>
            {activeMedications.map((med) => (
              <option key={med.id} value={med.id}>
                {med.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Overall Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-green-50 rounded-lg shadow p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Taken</h3>
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">✓</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-green-700">
            {selectedStats.taken}
          </p>
          <p className="text-xs text-gray-500 mt-1">Total doses taken</p>
        </div>

        <div className="bg-red-50 rounded-lg shadow p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Missed</h3>
            <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">✕</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-red-700">
            {selectedStats.missed}
          </p>
          <p className="text-xs text-gray-500 mt-1">Total doses missed</p>
        </div>

        <div className="bg-yellow-50 rounded-lg shadow p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Skipped</h3>
            <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">−</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-yellow-700">
            {selectedStats.skipped}
          </p>
          <p className="text-xs text-gray-500 mt-1">Total doses skipped</p>
        </div>

        <div className="bg-purple-50 rounded-lg shadow p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Adherence</h3>
            <TrendingUp className="w-10 h-10 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-purple-700">
            {selectedStats.adherenceRate}%
          </p>
          <p className="text-xs text-gray-500 mt-1">Overall rate</p>
        </div>
      </div>

      {/* Streak */}
      <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg shadow-lg p-6 border-l-4 border-orange-500">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center">
            <Award className="w-8 h-8 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">
              {selectedStreak} Day{selectedStreak !== 1 ? "s" : ""} Streak! 🔥
            </h3>
            <p className="text-sm text-gray-600">
              {selectedStreak > 0
                ? `Amazing! Keep up the great work!`
                : `Start your streak by taking your medications on time`}
            </p>
          </div>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          Last 7 Days
        </h3>

        <div className="space-y-3">
          {weeklyData.map((day, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className="w-20 text-sm text-gray-600">
                <div className="font-medium">{day.day}</div>
                <div className="text-xs">{day.date}</div>
              </div>

              <div className="flex-1">
                <div className="h-8 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full flex items-center justify-end pr-3 text-xs font-semibold text-white transition-all ${
                      day.rate >= 80
                        ? "bg-green-500"
                        : day.rate >= 50
                        ? "bg-yellow-500"
                        : day.rate > 0
                        ? "bg-orange-500"
                        : "bg-gray-300"
                    }`}
                    style={{ width: `${day.total > 0 ? day.rate : 0}%` }}
                  >
                    {day.rate > 0 && `${day.rate}%`}
                  </div>
                </div>
              </div>

              <div className="w-24 text-sm text-gray-600 text-right">
                <span className="font-medium">{day.taken}</span> / {day.total}
              </div>
            </div>
          ))}
        </div>

        {weeklyData.every((d) => d.total === 0) && (
          <div className="text-center py-8 text-gray-500">
            <p>No medication logs yet</p>
            <p className="text-sm mt-1">
              Start logging your medications to see weekly trends
            </p>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          Recent Activity
        </h3>

        {logs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No activity yet</p>
            <p className="text-sm mt-1">
              Your medication history will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {logs
              .slice()
              .reverse()
              .slice(0, 20)
              .map((log) => {
                const med = medications.find((m) => m.id === log.medicationId);
                if (!med) return null;

                const statusColors = {
                  taken: "bg-green-100 text-green-800 border-green-300",
                  missed: "bg-red-100 text-red-800 border-red-300",
                  skipped: "bg-yellow-100 text-yellow-800 border-yellow-300",
                };

                return (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-gray-50 border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      {med.image ? (
                        <img
                          src={med.image}
                          alt={med.name}
                          className="w-12 h-12 object-cover rounded-lg border-2 border-gray-200"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <span className="text-blue-600 font-bold">
                            {med.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-800">{med.name}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(log.loggedAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        statusColors[log.status]
                      }`}
                    >
                      {log.status.toUpperCase()}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
