import React, { useState } from "react";
import { Pill, Clock, CheckCircle, XCircle } from "lucide-react";

const ScheduleItem = ({ medication, onLog, log }) => {
  const [isRemoving, setIsRemoving] = useState(false);

  const statusColors = {
    taken: "bg-green-100 border-green-500",
    missed: "bg-red-100 border-red-500",
    skipped: "bg-yellow-100 border-yellow-500",
  };

  const statusBadges = {
    taken: "bg-green-200 text-green-800",
    missed: "bg-red-200 text-red-800",
    skipped: "bg-yellow-200 text-yellow-800",
  };

  const handleLog = (status) => {
    setIsRemoving(true);

    setTimeout(() => {
      onLog(medication.id, medication.timeString, status);
    }, 300);
  };

  return (
    <div
      className={`p-4 rounded-lg border-l-4 mb-3 transition-all duration-300 ${
        isRemoving ? "opacity-0 translate-x-full" : "opacity-100 translate-x-0"
      } ${log ? statusColors[log.status] : "bg-white border-gray-300"}`}
    >
      <div className="flex justify-between items-start gap-4">
        {medication.image && (
          <img
            src={medication.image}
            alt={medication.name}
            className="w-20 h-20 object-cover rounded-lg border-2 border-gray-200 flex-shrink-0"
          />
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {!medication.image && (
              <Pill className="w-5 h-5 text-blue-600 flex-shrink-0" />
            )}
            <h3 className="font-semibold text-gray-800 truncate">
              {medication.name}
            </h3>
          </div>
          <p className="text-sm text-gray-600">Dosage: {medication.dosage}</p>
          <div className="flex items-center gap-2 mt-1">
            <Clock className="w-4 h-4 text-gray-500 flex-shrink-0" />
            <span className="text-sm text-gray-600">
              {medication.timeString}
            </span>
          </div>
          {medication.notes && (
            <p className="text-xs text-gray-500 mt-2 italic bg-gray-50 p-2 rounded">
              📝 {medication.notes}
            </p>
          )}
        </div>

        {!log && (
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={() => handleLog("taken")}
              disabled={isRemoving}
              className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50"
              title="Mark as Taken"
            >
              <CheckCircle className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleLog("skipped")}
              disabled={isRemoving}
              className="p-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition disabled:opacity-50"
              title="Skip Dose"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        {log && (
          <div className="text-right flex-shrink-0">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded ${
                statusBadges[log.status]
              }`}
            >
              {log.status.toUpperCase()}
            </span>
            {log.actualTime && (
              <p className="text-xs text-gray-500 mt-2">
                at{" "}
                {new Date(log.actualTime).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleItem;
