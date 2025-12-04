import React from "react";

const StatsCard = ({ medications, adherenceRate, todayScheduleCount }) => {
  return (
    <div className="grid grid-cols-3 gap-4 bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="bg-blue-50 p-4 rounded-lg text-center">
        <p className="text-2xl font-bold text-blue-600">{medications.length}</p>
        <p className="text-sm text-gray-600">Active Meds</p>
      </div>
      <div className="bg-green-50 p-4 rounded-lg text-center">
        <p className="text-2xl font-bold text-green-600">{adherenceRate}%</p>
        <p className="text-sm text-gray-600">Adherence (7d)</p>
      </div>
      <div className="bg-purple-50 p-4 rounded-lg text-center">
        <p className="text-2xl font-bold text-purple-600">
          {todayScheduleCount}
        </p>
        <p className="text-sm text-gray-600">Today's Doses</p>
      </div>
    </div>
  );
};

export default StatsCard;
