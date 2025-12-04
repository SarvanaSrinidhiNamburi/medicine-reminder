import React from "react";
import { Pill, Plus, Bell } from "lucide-react";

const Header = ({
  onAddClick,
  notificationsEnabled,
  onEnableNotifications,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Pill className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 flex-shrink-0" />
            <span className="truncate">MedReminder</span>
          </h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">
            Stay on track with your medications
          </p>
        </div>

        <button
          onClick={onAddClick}
          className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 sm:py-2.5 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 font-medium text-sm sm:text-base flex-shrink-0"
        >
          <Plus className="w-5 h-5" />
          Add Medication
        </button>
      </div>

      {!notificationsEnabled && (
        <button
          onClick={onEnableNotifications}
          className="w-full bg-yellow-100 text-yellow-800 px-4 py-2 sm:py-2.5 rounded-lg hover:bg-yellow-200 transition flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          <Bell className="w-5 h-5 flex-shrink-0" />
          <span className="truncate">Enable Notifications for Reminders</span>
        </button>
      )}
    </div>
  );
};

export default Header;
