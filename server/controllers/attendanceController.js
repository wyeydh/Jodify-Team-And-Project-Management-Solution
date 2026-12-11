const pool = require('../config/db');

exports.checkIn = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const existing = await pool.query(
      'SELECT * FROM attendance WHERE user_id = $1 AND date = $2',
      [req.user.id, today]
    );

    if (existing.rows.length > 0 && existing.rows[0].check_in) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const result = await pool.query(
      `INSERT INTO attendance (user_id, date, check_in, status)
       VALUES ($1, $2, NOW(), 'present')
       ON CONFLICT (user_id, date) DO UPDATE SET check_in = NOW(), status = 'present'
       RETURNING *`,
      [req.user.id, today]
    );

    res.json({ message: 'Checked in successfully', attendance: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const result = await pool.query(
      `UPDATE attendance SET check_out = NOW() WHERE user_id = $1 AND date = $2 RETURNING *`,
      [req.user.id, today]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'No check-in record found for today' });
    }

    res.json({ message: 'Checked out successfully', attendance: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;
    let query = 'SELECT * FROM attendance WHERE user_id = $1';
    const params = [req.user.id];

    if (month && year) {
      query += ` AND EXTRACT(MONTH FROM date) = $2 AND EXTRACT(YEAR FROM date) = $3`;
      params.push(month, year);
    }

    query += ' ORDER BY date DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getToday = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const result = await pool.query(
      'SELECT * FROM attendance WHERE user_id = $1 AND date = $2',
      [req.user.id, today]
    );
    res.json(result.rows[0] || null);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const { date, user_id } = req.query;
    let query = `SELECT a.*, u.first_name || ' ' || u.last_name as user_name, u.email, u.position
                 FROM attendance a JOIN users u ON a.user_id = u.id WHERE 1=1`;
    const params = [];
    let paramIdx = 1;

    if (date) { query += ` AND a.date = $${paramIdx++}`; params.push(date); }
    if (user_id) { query += ` AND a.user_id = $${paramIdx++}`; params.push(user_id); }

    query += ' ORDER BY a.date DESC, u.first_name';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
