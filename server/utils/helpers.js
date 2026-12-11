const pool = require('../config/db');

const logActivity = async (userId, action, entityType, entityId, details, ipAddress) => {
  try {
    await pool.query(
      `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, action, entityType, entityId, details ? JSON.stringify(details) : null, ipAddress]
    );
  } catch (error) {
    console.error('Error logging activity:', error.message);
  }
};

const createNotification = async (
  userId,
  title,
  message,
  type = 'info',
  link = null,
  relatedEntityType = null,
  relatedEntityId = null
) => {
  if (!userId) return;
  try {
    await pool.query(
      `INSERT INTO notifications (user_id, title, message, type, link, related_entity_type, related_entity_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, title, message, type, link, relatedEntityType, relatedEntityId]
    );
  } catch (error) {
    console.error('Error creating notification:', error.message);
  }
};

const notifyAdmins = async (
  title,
  message,
  type = 'info',
  relatedEntityType = null,
  relatedEntityId = null,
  excludeUserId = null
) => {
  try {
    const admins = await pool.query(`SELECT id FROM users WHERE role = 'admin' AND is_active = true`);
    await Promise.all(
      admins.rows
        .filter((a) => a.id !== excludeUserId)
        .map((a) =>
          createNotification(a.id, title, message, type, null, relatedEntityType, relatedEntityId)
        )
    );
  } catch (error) {
    console.error('Error notifying admins:', error.message);
  }
};

module.exports = { logActivity, createNotification, notifyAdmins };
