import React from "react";
import { Pill } from "lucide-react";
import MedicationCard from "../components/MedicationCard";

const AllMedications = ({ medications, onEdit, onDelete }) => {
  if (medications.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          My Medications
        </h2>
        <div className="text-center py-12 text-gray-500">
          <Pill className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No medications added yet</p>
          <p className="text-sm mt-2">Click "Add Medication" to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        My Medications
        <span className="text-sm font-normal text-gray-500 ml-2">
          ({medications.length} active)
        </span>
      </h2>

      <div className="space-y-3">
        {medications.map((med) => (
          <MedicationCard
            key={med.id}
            medication={med}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
};

export default AllMedications;
