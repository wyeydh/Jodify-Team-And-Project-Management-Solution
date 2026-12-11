const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { logActivity, createNotification, notifyAdmins } = require('../utils/helpers');

exports.getAll = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT id, first_name, last_name, email, role, phone, avatar, position, is_active, created_at
                 FROM users WHERE 1=1`;
    const params = [];
    let paramIdx = 1;

    if (role) {
      query += ` AND role = $${paramIdx++}`;
      params.push(role);
    }
    if (search) {
      query += ` AND (first_name ILIKE $${paramIdx} OR last_name ILIKE $${paramIdx} OR email ILIKE $${paramIdx})`;
      params.push(`%${search}%`);
      paramIdx++;
    }

    const countQuery = `SELECT COUNT(*) FROM (${query}) as count_subquery`;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0]?.count || 0);

    query += ` ORDER BY created_at DESC LIMIT $${paramIdx++} OFFSET $${paramIdx++}`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, params);
    res.json({
      users: result.rows,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, first_name, last_name, email, role, phone, avatar, position, is_active, created_at
       FROM users WHERE id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.create = async (req, res) => {
  try {
    const { first_name, last_name, email, password, role, phone, position } = req.body;
    if (!first_name || !last_name || !email || !password || !role) {
      return res.status(400).json({ message: 'Required fields: first_name, last_name, email, password, role' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ message: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password, role, phone, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, first_name, last_name, email, role, phone, position, is_active, created_at`,
      [first_name, last_name, email, hashed, role, phone || null, position || null]
    );

    const createdUser = result.rows[0];
    await logActivity(req.user.id, 'create_user', 'user', createdUser.id, { email, role }, req.ip);

    if (role === 'team_leader') {
      await notifyAdmins(
        'Team Leader Account Created',
        `${createdUser.first_name} ${createdUser.last_name} was added as a Team Leader.`,
        'user',
        'user',
        createdUser.id,
        req.user.id
      );
      await createNotification(
        createdUser.id,
        'Welcome Team Leader',
        'Your Team Leader account has been provisioned by an Admin.',
        'success',
        null,
        'user',
        createdUser.id
      );
    } else if (role === 'employee') {
      await notifyAdmins(
        'New Employee Created',
        `${createdUser.first_name} ${createdUser.last_name} joined as an Employee.`,
        'user',
        'user',
        createdUser.id,
        req.user.id
      );
    }

    res.status(201).json({ message: 'User created', user: createdUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.update = async (req, res) => {
  try {
    const { first_name, last_name, email, role, phone, position, is_active } = req.body;
    const result = await pool.query(
      `UPDATE users SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name),
       email = COALESCE($3, email), role = COALESCE($4, role), phone = COALESCE($5, phone),
       position = COALESCE($6, position), is_active = COALESCE($7, is_active)
       WHERE id = $8
       RETURNING id, first_name, last_name, email, role, phone, position, is_active, created_at`,
      [first_name, last_name, email, role, phone, position, is_active, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    await logActivity(req.user.id, 'update_user', 'user', req.params.id, null, req.ip);
    res.json({ message: 'User updated', user: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Email already exists' });
    res.status(500).json({ message: 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id, email', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    await logActivity(req.user.id, 'delete_user', 'user', req.params.id, { email: result.rows[0].email }, req.ip);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
