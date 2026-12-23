const Notification = require('../models/Notification');

const createNotification = async ({ recipient, incident, type, message }) => {
  if (!recipient) return null;
  try {
    return await Notification.create({
      recipient,
      incident: incident || null,
      type,
      message,
    });
  } catch (err) {
    // Notification creation should never break primary incident workflows
    return null;
  }
};

module.exports = { createNotification };
