export const generateScheduleTimes = (frequency, customTimes = []) => {
  const schedules = {
    "once-daily": ["09:00"],
    "twice-daily": ["09:00", "21:00"],
    "three-times": ["08:00", "14:00", "20:00"],
    "four-times": ["08:00", "12:00", "16:00", "20:00"],
    custom: customTimes,
  };

  return schedules[frequency] || [];
};

export const formatTime = (time) => {
  const [hours, minutes] = time.split(":");
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
};

export const isTimePast = (timeString) => {
  const [hours, minutes] = timeString.split(":");
  const scheduledDate = new Date();
  scheduledDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  return scheduledDate < new Date();
};

export const getTodaySchedule = (medications) => {
  const schedule = [];

  medications.forEach((med) => {
    med.times.forEach((time) => {
      const [hours, minutes] = time.split(":");
      const scheduledDate = new Date();
      scheduledDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      schedule.push({
        ...med,
        scheduledTime: scheduledDate,
        timeString: time,
        isPast: scheduledDate < new Date(),
      });
    });
  });

  return schedule.sort((a, b) => a.scheduledTime - b.scheduledTime);
};

export const isSameDay = (date1, date2) => {
  return new Date(date1).toDateString() === new Date(date2).toDateString();
};
