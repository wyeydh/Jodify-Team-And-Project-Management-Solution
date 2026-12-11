const pool = require('../config/db');
const { logActivity } = require('../utils/helpers');

exports.getAll = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, d.name as department_name,
       u.first_name || ' ' || u.last_name as leader_name,
       (SELECT COUNT(*) FROM team_members tm WHERE tm.team_id = t.id) as member_count
       FROM teams t
       LEFT JOIN departments d ON t.department_id = d.id
       LEFT JOIN users u ON t.leader_id = u.id
       ORDER BY t.name`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, d.name as department_name,
       u.first_name || ' ' || u.last_name as leader_name
       FROM teams t
       LEFT JOIN departments d ON t.department_id = d.id
       LEFT JOIN users u ON t.leader_id = u.id
       WHERE t.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Team not found' });

    // Get members
    const members = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.position, u.avatar, tm.joined_at
       FROM team_members tm JOIN users u ON tm.user_id = u.id WHERE tm.team_id = $1`,
      [req.params.id]
    );

    res.json({ ...result.rows[0], members: members.rows });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, description, department_id, leader_id } = req.body;
    if (!name) return res.status(400).json({ message: 'Team name is required' });

    const result = await pool.query(
      `INSERT INTO teams (name, description, department_id, leader_id) VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, description || null, department_id || null, leader_id || null]
    );

    await logActivity(req.user.id, 'create_team', 'team', result.rows[0].id, { name }, req.ip);
    res.status(201).json({ message: 'Team created', team: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, description, department_id, leader_id, is_active } = req.body;
    const result = await pool.query(
      `UPDATE teams SET name = COALESCE($1, name), description = COALESCE($2, description),
       department_id = COALESCE($3, department_id), leader_id = COALESCE($4, leader_id),
       is_active = COALESCE($5, is_active) WHERE id = $6 RETURNING *`,
      [name || null, description !== undefined ? description : null, department_id || null, leader_id || null, is_active !== undefined ? is_active : null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Team not found' });

    await logActivity(req.user.id, 'update_team', 'team', req.params.id, null, req.ip);
    res.json({ message: 'Team updated', team: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM teams WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Team not found' });

    await logActivity(req.user.id, 'delete_team', 'team', req.params.id, null, req.ip);
    res.json({ message: 'Team deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { user_id } = req.body;
    if (!user_id) return res.status(400).json({ message: 'user_id is required' });

    await pool.query('INSERT INTO team_members (team_id, user_id) VALUES ($1, $2)', [req.params.id, user_id]);
    res.status(201).json({ message: 'Member added to team' });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'User is already a team member' });
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM team_members WHERE team_id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.params.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Member not found in team' });
    res.json({ message: 'Member removed from team' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMyTeam = async (req, res) => {
  try {
    // For team leader - get teams they lead
    if (req.user.role === 'team_leader') {
      const result = await pool.query(
        `SELECT t.*, d.name as department_name,
         (SELECT COUNT(*) FROM team_members tm WHERE tm.team_id = t.id) as member_count
         FROM teams t LEFT JOIN departments d ON t.department_id = d.id
         WHERE t.leader_id = $1`,
        [req.user.id]
      );
      if (result.rows.length > 0) {
        const members = await pool.query(
          `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.position, u.avatar
           FROM team_members tm JOIN users u ON tm.user_id = u.id WHERE tm.team_id = $1`,
          [result.rows[0].id]
        );
        return res.json({ ...result.rows[0], members: members.rows });
      }
    }
    // For employee - get teams they belong to
    const result = await pool.query(
      `SELECT t.*, d.name as department_name,
       u.first_name || ' ' || u.last_name as leader_name
       FROM team_members tm
       JOIN teams t ON tm.team_id = t.id
       LEFT JOIN departments d ON t.department_id = d.id
       LEFT JOIN users u ON t.leader_id = u.id
       WHERE tm.user_id = $1`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
