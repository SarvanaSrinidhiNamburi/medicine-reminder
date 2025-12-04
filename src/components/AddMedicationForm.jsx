import React, { useState, useRef, useEffect } from "react";
import { Camera, Upload, X, Lightbulb } from "lucide-react";
import { generateScheduleTimes } from "../utils/timeUtils";
import { createMedication } from "../utils/medicationUtils";
import {
  convertImageToBase64,
  compressImage,
  validateImageFile,
} from "../utils/imageUtils";
import {
  suggestTimesForMedication,
  hasSmartSuggestions,
} from "../utils/smartTimeSuggestions";

const AddMedicationForm = ({ onAdd, onCancel, editMed = null }) => {
  const [formData, setFormData] = useState({
    name: editMed?.name || "",
    dosage: editMed?.dosage || "",
    frequency: editMed?.frequency || "once-daily",
    customTimes: editMed?.times?.join(", ") || "",
    startDate: editMed?.startDate || new Date().toISOString().split("T")[0],
    notes: editMed?.notes || "",
    image: editMed?.image || null,
  });

  const [imagePreview, setImagePreview] = useState(editMed?.image || null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [smartSuggestion, setSmartSuggestion] = useState(null);
  const [showSuggestion, setShowSuggestion] = useState(false);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Smart suggestions when name changes
  useEffect(() => {
    if (formData.name.trim().length > 3 && !editMed) {
      const hasSuggestions = hasSmartSuggestions(formData.name);

      if (hasSuggestions) {
        const suggestion = suggestTimesForMedication(formData.name);
        setSmartSuggestion(suggestion);
        setShowSuggestion(true);
      } else {
        setSmartSuggestion(null);
        setShowSuggestion(false);
      }
    } else {
      setSmartSuggestion(null);
      setShowSuggestion(false);
    }
  }, [formData.name, editMed]);

  const handleImageSelect = async (file) => {
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    setIsProcessing(true);

    try {
      let base64 = await convertImageToBase64(file);
      base64 = await compressImage(base64);

      setFormData((prev) => ({ ...prev, image: base64 }));
      setImagePreview(base64);
    } catch (error) {
      console.error("Error processing image:", error);
      alert("Failed to process image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleImageSelect(file);
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  const handleApplySuggestion = () => {
    if (smartSuggestion) {
      setFormData((prev) => ({
        ...prev,
        frequency: smartSuggestion.frequency,
        customTimes:
          smartSuggestion.frequency === "custom"
            ? smartSuggestion.times.join(", ")
            : "",
      }));
      setShowSuggestion(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.name.trim() && !formData.image) {
      alert("Please enter medication name or add an image");
      return;
    }
    if (!formData.dosage.trim()) {
      alert("Please enter dosage");
      return;
    }

    let times = [];
    if (formData.frequency === "custom") {
      if (!formData.customTimes.trim()) {
        alert("Please enter custom times");
        return;
      }
      times = formData.customTimes
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t);
    } else {
      times = generateScheduleTimes(formData.frequency);
    }

    const medication = createMedication(
      formData.name.trim() || "Medicine",
      formData.dosage.trim(),
      formData.frequency,
      times,
      formData.startDate,
      formData.notes.trim(),
      formData.image
    );

    if (editMed) {
      medication.id = editMed.id;
      medication.createdAt = editMed.createdAt;
    }

    onAdd(medication);
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        {editMed ? "Edit Medication" : "Add New Medication"}
      </h2>

      <div className="space-y-4">
        {/* Image Upload Section */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Medication Photo (Optional)
          </label>

          {!imagePreview ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="flex flex-col items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition border border-blue-200"
                >
                  <Upload className="w-8 h-8 text-blue-600 mb-2" />
                  <span className="text-sm font-medium text-blue-600">
                    {isProcessing ? "Processing..." : "Upload Photo"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={isProcessing}
                  className="flex flex-col items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition border border-green-200"
                >
                  <Camera className="w-8 h-8 text-green-600 mb-2" />
                  <span className="text-sm font-medium text-green-600">
                    {isProcessing ? "Processing..." : "Take Photo"}
                  </span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileInputChange}
                className="hidden"
              />

              <p className="text-xs text-gray-500 text-center">
                Add a photo to easily identify your medication
              </p>
            </div>
          ) : (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Medication preview"
                className="w-full h-48 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition shadow-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Medication Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Medication Name {!imagePreview && "*"}
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Aspirin Morning, Amoxicillin, Vitamin D"
          />
          <p className="text-xs text-gray-500 mt-1">
            💡 Tip: Include keywords like "morning", "antibiotic", or "after
            food" for smart time suggestions
          </p>
        </div>

        {/* Smart Suggestion Box */}
        {showSuggestion && smartSuggestion && (
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-l-4 border-purple-500 rounded-lg p-4 animate-slideIn">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h4 className="font-semibold text-purple-900 mb-1">
                  💡 Smart Suggestion
                </h4>
                <p className="text-sm text-purple-800 mb-2">
                  {smartSuggestion.reason}
                </p>
                <div className="bg-white rounded p-2 mb-3 text-sm">
                  <p className="text-gray-700">
                    <span className="font-medium">Frequency:</span>{" "}
                    {smartSuggestion.frequency.replace("-", " ")}
                  </p>
                  <p className="text-gray-700">
                    <span className="font-medium">Suggested Times:</span>{" "}
                    {smartSuggestion.times.join(", ")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleApplySuggestion}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-medium"
                  >
                    Apply Suggestion
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSuggestion(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm font-medium"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Dosage *
          </label>
          <input
            type="text"
            value={formData.dosage}
            onChange={(e) => handleChange("dosage", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., 100mg, 2 tablets"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Frequency *
          </label>
          <select
            value={formData.frequency}
            onChange={(e) => handleChange("frequency", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="once-daily">Once Daily</option>
            <option value="twice-daily">Twice Daily</option>
            <option value="three-times">Three Times Daily</option>
            <option value="four-times">Four Times Daily</option>
            <option value="custom">Custom Times</option>
          </select>
        </div>

        {formData.frequency === "custom" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Custom Times (comma-separated, 24hr format)
            </label>
            <input
              type="text"
              value={formData.customTimes}
              onChange={(e) => handleChange("customTimes", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., 08:00, 14:00, 20:00"
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter times in 24-hour format (HH:MM)
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => handleChange("startDate", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes (optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange("notes", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="e.g., Take with food, Avoid dairy"
            rows="3"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSubmit}
            disabled={isProcessing}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition font-medium disabled:bg-gray-400"
          >
            {isProcessing
              ? "Processing..."
              : editMed
              ? "Update Medication"
              : "Add Medication"}
          </button>
          <button
            onClick={onCancel}
            disabled={isProcessing}
            className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition font-medium disabled:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AddMedicationForm;
