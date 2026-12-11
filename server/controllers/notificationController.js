const pool = require('../config/db');
const { createNotification, notifyAdmins } = require('../utils/helpers');

let lastDeadlineCheck = 0;

// Check approaching deadlines (within 24h) and overdue tasks (throttled every 5 min)
async function checkTaskDeadlines() {
  const now = Date.now();
  if (now - lastDeadlineCheck < 5 * 60 * 1000) return;
  lastDeadlineCheck = now;

  try {
    // 1. Approaching deadlines (due today or tomorrow, not completed)
    const approaching = await pool.query(
      `SELECT id, title, assigned_to, assigned_by, due_date
       FROM tasks
       WHERE status != 'completed'
         AND due_date IS NOT NULL
         AND due_date >= CURRENT_DATE
         AND due_date <= CURRENT_DATE + INTERVAL '1 day'`
    );

    for (const task of approaching.rows) {
      const targets = [task.assigned_to, task.assigned_by].filter(Boolean);
      for (const uid of [...new Set(targets)]) {
        const exists = await pool.query(
          `SELECT 1 FROM notifications
           WHERE user_id = $1 AND related_entity_id = $2 AND title = 'Task Deadline Approaching'
             AND created_at > NOW() - INTERVAL '24 hours' LIMIT 1`,
          [uid, task.id]
        );
        if (exists.rows.length === 0) {
          await createNotification(
            uid,
            'Task Deadline Approaching',
            `Task "${task.title}" is due soon.`,
            'warning',
            null,
            'task',
            task.id
          );
        }
      }
    }

    // 2. Overdue tasks
    const overdue = await pool.query(
      `SELECT id, title, assigned_by
       FROM tasks
       WHERE status != 'completed'
         AND due_date IS NOT NULL
         AND due_date < CURRENT_DATE`
    );

    for (const task of overdue.rows) {
      const adminCheck = await pool.query(
        `SELECT 1 FROM notifications
         WHERE related_entity_id = $1 AND title = 'Task Overdue'
           AND created_at > NOW() - INTERVAL '24 hours' LIMIT 1`,
        [task.id]
      );
      if (adminCheck.rows.length === 0) {
        await notifyAdmins(
          'Task Overdue',
          `Task "${task.title}" has passed its due date.`,
          'error',
          'task',
          task.id
        );
      }
    }
  } catch (error) {
    console.error('Deadline check error:', error.message);
  }
}

exports.getAll = async (req, res) => {
  try {
    await checkTaskDeadlines();

    const { filter = 'all', limit = 50 } = req.query;
    let query = `SELECT * FROM notifications WHERE user_id = $1`;
    const params = [req.user.id];

    if (filter === 'unread') {
      query += ` AND is_read = false`;
    } else if (filter === 'read') {
      query += ` AND is_read = true`;
    }

    query += ` ORDER BY created_at DESC LIMIT $2`;
    params.push(parseInt(limit, 10) || 50);

    const [listRes, countRes] = await Promise.all([
      pool.query(query, params),
      pool.query(
        'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
        [req.user.id]
      ),
    ]);

    res.json({
      notifications: listRes.rows,
      unreadCount: parseInt(countRes.rows[0].count, 10),
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [req.user.id]
    );
    res.json({ unreadCount: parseInt(result.rows[0].count, 10) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.markRead = async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json({ message: 'Notification marked as read', notification: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.mark = async (req, res) => {
  try {
    const { ids, is_read = true } = req.body || {};
    if (Array.isArray(ids) && ids.length > 0) {
      await pool.query(
        'UPDATE notifications SET is_read = $1 WHERE id = ANY($2::uuid[]) AND user_id = $3',
        [Boolean(is_read), ids, req.user.id]
      );
    } else {
      await pool.query(
        'UPDATE notifications SET is_read = $1 WHERE user_id = $2 AND is_read = false',
        [Boolean(is_read), req.user.id]
      );
    }
    res.json({ message: 'Notifications updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
