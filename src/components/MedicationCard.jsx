import React from "react";
import { Edit2, Trash2, Clock, Pill } from "lucide-react";

const MedicationCard = ({ medication, onEdit, onDelete }) => {
  return (
    <div className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition bg-white">
      <div className="flex justify-between items-start gap-4">
        {medication.image ? (
          <img
            src={medication.image}
            alt={medication.name}
            className="w-24 h-24 object-cover rounded-lg border-2 border-gray-200"
          />
        ) : (
          <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center border-2 border-gray-200">
            <Pill className="w-12 h-12 text-blue-600" />
          </div>
        )}

        <div className="flex-1">
          <h3 className="font-semibold text-lg text-gray-800 mb-1">
            {medication.name}
          </h3>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Dosage:</span> {medication.dosage}
            </p>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <p className="text-sm text-gray-600">
                {medication.times.join(", ")}
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Frequency:{" "}
              <span className="capitalize">
                {medication.frequency.replace("-", " ")}
              </span>
            </p>
            {medication.notes && (
              <p className="text-xs text-gray-500 mt-2 italic bg-gray-50 p-2 rounded">
                📝 {medication.notes}
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onEdit(medication)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
            title="Edit Medication"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(medication.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
            title="Delete Medication"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MedicationCard;
