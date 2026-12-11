const pool = require('../config/db');
const { logActivity } = require('../utils/helpers');

exports.getAll = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, u.first_name || ' ' || u.last_name as head_name,
       (SELECT COUNT(*) FROM teams t WHERE t.department_id = d.id) as team_count
       FROM departments d
       LEFT JOIN users u ON d.head_id = u.id
       ORDER BY d.name`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, u.first_name || ' ' || u.last_name as head_name
       FROM departments d LEFT JOIN users u ON d.head_id = u.id WHERE d.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Department not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, description, head_id } = req.body;
    if (!name) return res.status(400).json({ message: 'Department name is required' });

    const result = await pool.query(
      `INSERT INTO departments (name, description, head_id) VALUES ($1, $2, $3) RETURNING *`,
      [name, description || null, head_id || null]
    );

    await logActivity(req.user.id, 'create_department', 'department', result.rows[0].id, { name }, req.ip);
    res.status(201).json({ message: 'Department created', department: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Department name already exists' });
    res.status(500).json({ message: 'Server error' });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, description, head_id, is_active } = req.body;
    const result = await pool.query(
      `UPDATE departments SET name = COALESCE($1, name), description = COALESCE($2, description),
       head_id = COALESCE($3, head_id), is_active = COALESCE($4, is_active)
       WHERE id = $5 RETURNING *`,
      [name || null, description !== undefined ? description : null, head_id || null, is_active !== undefined ? is_active : null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Department not found' });

    await logActivity(req.user.id, 'update_department', 'department', req.params.id, null, req.ip);
    res.json({ message: 'Department updated', department: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Department name already exists' });
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM departments WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Department not found' });

    await logActivity(req.user.id, 'delete_department', 'department', req.params.id, null, req.ip);
    res.json({ message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
