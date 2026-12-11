const pool = require('../config/db');
const { createNotification, notifyAdmins } = require('../utils/helpers');

exports.create = async (req, res) => {
  try {
    const { leave_type, start_date, end_date, reason } = req.body;
    if (!leave_type || !start_date || !end_date) {
      return res.status(400).json({ message: 'leave_type, start_date and end_date are required' });
    }

    const result = await pool.query(
      `INSERT INTO leave_requests (user_id, leave_type, start_date, end_date, reason)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, leave_type, start_date, end_date, reason || null]
    );

    const leave = result.rows[0];
    const requesterName = `${req.user.first_name} ${req.user.last_name}`;

    // Notify Admins
    await notifyAdmins(
      'New Leave Request Submitted',
      `${requesterName} requested ${leave_type} leave (${start_date} to ${end_date}).`,
      'leave',
      'leave',
      leave.id
    );

    // Notify Team Leader(s) of the employee's team
    const leaders = await pool.query(
      `SELECT DISTINCT t.leader_id FROM teams t
       JOIN team_members tm ON tm.team_id = t.id
       WHERE tm.user_id = $1 AND t.leader_id IS NOT NULL`,
      [req.user.id]
    );
    for (const row of leaders.rows) {
      await createNotification(
        row.leader_id,
        'Leave Request Submitted',
        `${requesterName} submitted a ${leave_type} leave request.`,
        'leave',
        null,
        'leave',
        leave.id
      );
    }

    res.status(201).json({ message: 'Leave request submitted', leave });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMyLeaves = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT lr.*, u.first_name || ' ' || u.last_name as approved_by_name
       FROM leave_requests lr
       LEFT JOIN users u ON lr.approved_by = u.id
       WHERE lr.user_id = $1
       ORDER BY lr.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAll = async (req, res) => {
  try {
    const { status } = req.query;
    let query = `SELECT lr.*, u.first_name || ' ' || u.last_name as user_name, u.email, u.position,
                 u2.first_name || ' ' || u2.last_name as approved_by_name
                 FROM leave_requests lr
                 JOIN users u ON lr.user_id = u.id
                 LEFT JOIN users u2 ON lr.approved_by = u2.id WHERE 1=1`;
    const params = [];
    let paramIdx = 1;

    if (status) { query += ` AND lr.status = $${paramIdx++}`; params.push(status); }

    query += ' ORDER BY lr.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.review = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const result = await pool.query(
      `UPDATE leave_requests SET status = $1, approved_by = $2, reviewed_at = NOW()
       WHERE id = $3 RETURNING *`,
      [status, req.user.id, req.params.id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Leave request not found' });

    await createNotification(
      result.rows[0].user_id,
      `Leave Request ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      `Your ${result.rows[0].leave_type} leave request has been ${status}`,
      'leave'
    );

    res.json({ message: `Leave request ${status}`, leave: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
