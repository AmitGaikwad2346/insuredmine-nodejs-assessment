const ScheduledMessage = require("../models/scheduledMessage.model");

const scheduleMessage = async (req, res) => {
  try {
    const { message, day, time } = req.body;

    // Validate required fields.
    if (typeof message !== "string" || !message.trim() || !day || !time) {
      return res.status(400).json({
        success: false,
        message: "A non-empty message, day and time are required",
      });
    }

    // Expected formats: YYYY-MM-DD and HH:mm.
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid input. Use day: YYYY-MM-DD and time: HH:mm",
      });
    }

    // Interpret the supplied date and time as IST (UTC+05:30).
    const scheduledAt = new Date(`${day}T${time}:00+05:30`);

    // Validate the actual calendar date.
    const [year, month, date] = day.split("-").map(Number);

    const calendarDate = new Date(Date.UTC(year, month - 1, date));

    const isValidDate =
      calendarDate.getUTCFullYear() === year &&
      calendarDate.getUTCMonth() === month - 1 &&
      calendarDate.getUTCDate() === date;

    if (!isValidDate || Number.isNaN(scheduledAt.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid calendar date",
      });
    }

    if (scheduledAt <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Scheduled date and time must be in the future",
      });
    }

    const scheduledMessage = await ScheduledMessage.create({
      message: message.trim(),
      scheduledAt,
    });

    return res.status(201).json({
      success: true,
      message: "Message scheduled successfully",
      data: scheduledMessage,
    });
  } catch (error) {
    console.error("Schedule message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to schedule message",
    });
  }
};

module.exports = { scheduleMessage };
