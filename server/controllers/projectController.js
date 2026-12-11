const pool = require('../config/db');
const { logActivity, createNotification, notifyAdmins } = require('../utils/helpers');

exports.getAll = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT p.*, u.first_name || ' ' || u.last_name as manager_name,
                 t.name as team_name,
                 (SELECT COUNT(*) FROM tasks tk WHERE tk.project_id = p.id) as task_count,
                 (SELECT COUNT(*) FROM tasks tk WHERE tk.project_id = p.id AND tk.status = 'completed') as completed_tasks
                 FROM projects p
                 LEFT JOIN users u ON p.manager_id = u.id
                 LEFT JOIN teams t ON p.team_id = t.id WHERE 1=1`;
    const params = [];
    let paramIdx = 1;

    // Role-based filtering
    if (req.user.role === 'team_leader') {
      query += ` AND p.manager_id = $${paramIdx++}`;
      params.push(req.user.id);
    } else if (req.user.role === 'employee') {
      query += ` AND (p.id IN (SELECT pm.project_id FROM project_members pm WHERE pm.user_id = $${paramIdx})
                 OR p.team_id IN (SELECT tm.team_id FROM team_members tm WHERE tm.user_id = $${paramIdx}))`;
      params.push(req.user.id);
      paramIdx++;
    }

    if (status) { query += ` AND p.status = $${paramIdx++}`; params.push(status); }
    if (search) {
      query += ` AND (p.name ILIKE $${paramIdx} OR p.description ILIKE $${paramIdx})`;
      params.push(`%${search}%`); paramIdx++;
    }

    const countQuery = `SELECT COUNT(*) FROM (${query}) as count_subquery`;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0]?.count || 0);

    query += ` ORDER BY p.created_at DESC LIMIT $${paramIdx++} OFFSET $${paramIdx++}`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, params);
    res.json({
      projects: result.rows,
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
      `SELECT p.*, u.first_name || ' ' || u.last_name as manager_name,
       t.name as team_name
       FROM projects p
       LEFT JOIN users u ON p.manager_id = u.id
       LEFT JOIN teams t ON p.team_id = t.id
       WHERE p.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Project not found' });

    const members = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.position, u.avatar, pm.role as project_role
       FROM project_members pm JOIN users u ON pm.user_id = u.id WHERE pm.project_id = $1`,
      [req.params.id]
    );

    const tasks = await pool.query(
      `SELECT tk.*, u.first_name || ' ' || u.last_name as assignee_name
       FROM tasks tk LEFT JOIN users u ON tk.assigned_to = u.id WHERE tk.project_id = $1 ORDER BY tk.created_at DESC`,
      [req.params.id]
    );

    const activities = await pool.query(
      `SELECT al.*, u.first_name || ' ' || u.last_name as user_name
       FROM activity_logs al
       LEFT JOIN users u ON al.user_id = u.id
       WHERE al.entity_id = $1
       ORDER BY al.created_at DESC LIMIT 20`,
      [req.params.id]
    );

    res.json({ ...result.rows[0], members: members.rows, tasks: tasks.rows, activities: activities.rows });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, description, start_date, end_date, manager_id, team_id, status, priority } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name is required' });

    const result = await pool.query(
      `INSERT INTO projects (name, description, start_date, end_date, manager_id, team_id, status, priority)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [name, description || null, start_date || null, end_date || null, manager_id || null, team_id || null, status || 'planning', priority || 'medium']
    );

    if (manager_id) {
      await createNotification(manager_id, 'New Project Assigned', `You have been assigned as manager for "${name}"`, 'project', null, 'project', result.rows[0].id);
    }

    await notifyAdmins('New Project Created', `Project "${name}" was created.`, 'project', 'project', result.rows[0].id, req.user.id);
    await logActivity(req.user.id, 'create_project', 'project', result.rows[0].id, { name }, req.ip);
    res.status(201).json({ message: 'Project created', project: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, description, start_date, end_date, manager_id, team_id, status, progress, priority } = req.body;
    const result = await pool.query(
      `UPDATE projects SET name = COALESCE($1, name), description = COALESCE($2, description),
       start_date = COALESCE($3, start_date), end_date = COALESCE($4, end_date),
       manager_id = COALESCE($5, manager_id), team_id = COALESCE($6, team_id),
       status = COALESCE($7, status), progress = COALESCE($8, progress), priority = COALESCE($9, priority)
       WHERE id = $10 RETURNING *`,
      [
        name || null,
        description !== undefined ? description : null,
        start_date || null,
        end_date || null,
        manager_id || null,
        team_id || null,
        status || null,
        progress !== undefined && progress !== '' ? progress : null,
        priority || null,
        req.params.id
      ]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Project not found' });

    const updatedProj = result.rows[0];
    if (status || progress !== undefined) {
      const members = await pool.query('SELECT user_id FROM project_members WHERE project_id = $1', [req.params.id]);
      for (const m of members.rows) {
        if (m.user_id !== req.user.id) {
          await createNotification(
            m.user_id,
            'Important Project Update',
            `Project "${updatedProj.name}" was updated (Status: ${updatedProj.status}, Progress: ${updatedProj.progress}%).`,
            'project',
            null,
            'project',
            updatedProj.id
          );
        }
      }
    }

    await logActivity(req.user.id, 'update_project', 'project', req.params.id, null, req.ip);
    res.json({ message: 'Project updated', project: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM projects WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Project not found' });

    await logActivity(req.user.id, 'delete_project', 'project', req.params.id, null, req.ip);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { user_id, role = 'member' } = req.body;
    if (!user_id) return res.status(400).json({ message: 'user_id is required' });

    await pool.query(
      `INSERT INTO project_members (project_id, user_id, role)
       VALUES ($1, $2, $3)
       ON CONFLICT (project_id, user_id) DO UPDATE SET role = EXCLUDED.role`,
      [req.params.id, user_id, role]
    );

    const [userInfo, projInfo] = await Promise.all([
      pool.query('SELECT first_name, last_name, email, position, avatar FROM users WHERE id = $1', [user_id]),
      pool.query('SELECT id, name, manager_id FROM projects WHERE id = $1', [req.params.id]),
    ]);
    const member = userInfo.rows[0];
    const proj = projInfo.rows[0];
    if (proj && member) {
      await createNotification(
        user_id,
        'New Project Assigned',
        `You have been assigned to project "${proj.name}".`,
        'project',
        null,
        'project',
        proj.id
      );
      if (proj.manager_id && proj.manager_id !== req.user.id) {
        await createNotification(
          proj.manager_id,
          'Employee Assigned to Project',
          `${member.first_name} ${member.last_name} was assigned to "${proj.name}".`,
          'project',
          null,
          'project',
          proj.id
        );
      }
      await notifyAdmins(
        'Employee Assigned to Project',
        `${member.first_name} ${member.last_name} was assigned to "${proj.name}".`,
        'project',
        'project',
        proj.id,
        req.user.id
      );
    }

    await logActivity(req.user.id, 'add_project_member', 'project', req.params.id, { user_id }, req.ip);

    res.status(201).json({ message: 'Member added to project', user: member });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM project_members WHERE project_id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.params.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Member not found in project' });

    await logActivity(req.user.id, 'remove_project_member', 'project', req.params.id, { user_id: req.params.userId }, req.ip);
    res.json({ message: 'Member removed from project' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
