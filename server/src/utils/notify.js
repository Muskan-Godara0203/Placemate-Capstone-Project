const Notification = require('../models/Notification');

exports.notifyMany = async (userIds, { title, message, type = 'info', link }) => {
  if (!userIds.length) return 0;
  await Notification.insertMany(userIds.map((user) => ({ user, title, message, type, link })));
  return userIds.length;
};
