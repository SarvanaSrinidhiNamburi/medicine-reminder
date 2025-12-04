import React, { useEffect, useState } from "react";
import { Bell, X, CheckCircle, Clock } from "lucide-react";

const NotificationModal = ({ notification, onDismiss, onTaken }) => {
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onDismiss();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onDismiss]);

  if (!notification) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
        onClick={onDismiss}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-slideUp">
        <button
          onClick={onDismiss}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center animate-pulse-slow">
            <Bell className="w-10 h-10 text-white" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
          Time for Your Medication! ⏰
        </h2>

        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          {notification.image && (
            <img
              src={notification.image}
              alt={notification.name}
              className="w-full h-32 object-cover rounded-lg mb-3 border-2 border-blue-200"
            />
          )}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <p className="font-semibold text-gray-800 text-lg">
                {notification.name}
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>Scheduled for {notification.time}</span>
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-medium">Dosage:</span> {notification.dosage}
            </div>
            {notification.notes && (
              <div className="text-xs text-gray-500 italic bg-white p-2 rounded mt-2">
                📝 {notification.notes}
              </div>
            )}
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>Auto-dismiss in {timeLeft}s</span>
            <span>{Math.round((timeLeft / 30) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-1000"
              style={{ width: `${(timeLeft / 30) * 100}%` }}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onTaken}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 shadow-md"
          >
            <CheckCircle className="w-5 h-5" />
            I've Taken It
          </button>
          <button
            onClick={onDismiss}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-4 rounded-lg transition shadow-md"
          >
            Dismiss
          </button>
        </div>

        <button
          onClick={() => {
            alert("Snooze feature coming soon! 🔔");
            onDismiss();
          }}
          className="w-full mt-3 text-sm text-blue-600 hover:text-blue-800 font-medium py-2"
        >
          ⏰ Snooze for 5 minutes
        </button>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes pulse-slow {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }

        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default NotificationModal;
