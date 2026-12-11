const pool = require('../config/db');
const { logActivity, createNotification } = require('../utils/helpers');

exports.getAll = async (req, res) => {
  try {
    const { status, priority, project_id, assigned_to, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT tk.*, 
                 u1.first_name || ' ' || u1.last_name as assignee_name,
                 u2.first_name || ' ' || u2.last_name as assigner_name,
                 p.name as project_name
                 FROM tasks tk
                 LEFT JOIN users u1 ON tk.assigned_to = u1.id
                 LEFT JOIN users u2 ON tk.assigned_by = u2.id
                 LEFT JOIN projects p ON tk.project_id = p.id
                 WHERE 1=1`;
    const params = [];
    let paramIdx = 1;

    // Role-based filtering
    if (req.user.role === 'team_leader') {
      query += ` AND (tk.assigned_by = $${paramIdx} OR tk.project_id IN (
        SELECT pr.id FROM projects pr WHERE pr.manager_id = $${paramIdx}
      ))`;
      params.push(req.user.id);
      paramIdx++;
    } else if (req.user.role === 'employee') {
      query += ` AND tk.assigned_to = $${paramIdx++}`;
      params.push(req.user.id);
    }

    if (status) { query += ` AND tk.status = $${paramIdx++}`; params.push(status); }
    if (priority) { query += ` AND tk.priority = $${paramIdx++}`; params.push(priority); }
    if (project_id) { query += ` AND tk.project_id = $${paramIdx++}`; params.push(project_id); }
    if (assigned_to) { query += ` AND tk.assigned_to = $${paramIdx++}`; params.push(assigned_to); }
    if (search) {
      query += ` AND (tk.title ILIKE $${paramIdx} OR tk.description ILIKE $${paramIdx})`;
      params.push(`%${search}%`); paramIdx++;
    }

    const countQuery = `SELECT COUNT(*) FROM (${query}) as count_subquery`;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0]?.count || 0);

    query += ` ORDER BY CASE tk.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END, tk.due_date ASC NULLS LAST LIMIT $${paramIdx++} OFFSET $${paramIdx++}`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, params);
    res.json({
      tasks: result.rows,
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
      `SELECT tk.*,
       u1.first_name || ' ' || u1.last_name as assignee_name,
       u2.first_name || ' ' || u2.last_name as assigner_name,
       p.name as project_name
       FROM tasks tk
       LEFT JOIN users u1 ON tk.assigned_to = u1.id
       LEFT JOIN users u2 ON tk.assigned_by = u2.id
       LEFT JOIN projects p ON tk.project_id = p.id
       WHERE tk.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Task not found' });

    const comments = await pool.query(
      `SELECT tc.*, u.first_name || ' ' || u.last_name as user_name, u.avatar
       FROM task_comments tc JOIN users u ON tc.user_id = u.id WHERE tc.task_id = $1 ORDER BY tc.created_at ASC`,
      [req.params.id]
    );

    res.json({ ...result.rows[0], comments: comments.rows });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, description, project_id, assigned_to, priority, start_date, due_date } = req.body;
    if (!title) return res.status(400).json({ message: 'Task title is required' });

    let finalAssignedTo = null;
    const isUUID = (str) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);

    if (assigned_to) {
      if (isUUID(assigned_to)) {
        finalAssignedTo = assigned_to;
      } else {
        // Fallback: search user by full name or email if a display string was passed
        const userMatch = await pool.query(
          `SELECT id FROM users WHERE (first_name || ' ' || last_name) ILIKE $1 OR email ILIKE $1 LIMIT 1`,
          [assigned_to.trim()]
        );
        if (userMatch.rows.length > 0) {
          finalAssignedTo = userMatch.rows[0].id;
        }
      }
    }

    let finalProjectId = null;
    if (project_id && isUUID(project_id)) {
      finalProjectId = project_id;
    }

    const result = await pool.query(
      `INSERT INTO tasks (title, description, project_id, assigned_to, assigned_by, priority, start_date, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [title, description, finalProjectId, finalAssignedTo, req.user.id, priority || 'medium', start_date || null, due_date || null]
    );

    if (finalAssignedTo) {
      await createNotification(finalAssignedTo, 'New Task Assigned', `You have been assigned: "${title}"`, 'task', null, 'task', result.rows[0].id);
    }

    // Update project progress
    if (finalProjectId) await updateProjectProgress(finalProjectId);

    await logActivity(req.user.id, 'create_task', 'task', result.rows[0].id, { title }, req.ip);
    res.status(201).json({ message: 'Task created', task: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.update = async (req, res) => {
  try {
    const { title, description, assigned_to, priority, status, start_date, due_date } = req.body;

    // If employee, only allow status update
    if (req.user.role === 'employee') {
      if (title || description || assigned_to || priority) {
        return res.status(403).json({ message: 'Employees can only update task status' });
      }
    }

    let completedAt = null;
    if (status === 'completed') completedAt = new Date();

    let finalAssignedTo = undefined;
    const isUUID = (str) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);

    if (assigned_to !== undefined) {
      if (!assigned_to) {
        finalAssignedTo = null;
      } else if (isUUID(assigned_to)) {
        finalAssignedTo = assigned_to;
      } else {
        const userMatch = await pool.query(
          `SELECT id FROM users WHERE (first_name || ' ' || last_name) ILIKE $1 OR email ILIKE $1 LIMIT 1`,
          [assigned_to.trim()]
        );
        finalAssignedTo = userMatch.rows.length > 0 ? userMatch.rows[0].id : null;
      }
    }

    const result = await pool.query(
      `UPDATE tasks SET title = COALESCE($1, title), description = COALESCE($2, description),
       assigned_to = COALESCE($3, assigned_to), priority = COALESCE($4, priority),
       status = COALESCE($5, status), start_date = COALESCE($6, start_date),
       due_date = COALESCE($7, due_date), completed_at = COALESCE($8, completed_at)
       WHERE id = $9 RETURNING *`,
      [title || null, description !== undefined ? description : null, finalAssignedTo !== undefined ? finalAssignedTo : null, priority || null, status || null, start_date || null, due_date || null, completedAt, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Task not found' });

    // Update project progress
    if (result.rows[0].project_id) await updateProjectProgress(result.rows[0].project_id);

    // Notify team leader of status change
    if (status && result.rows[0].assigned_by) {
      await createNotification(
        result.rows[0].assigned_by,
        'Task Status Updated',
        `Task "${result.rows[0].title}" status changed to ${status}`,
        'task'
      );
    }

    await logActivity(req.user.id, 'update_task', 'task', req.params.id, { status }, req.ip);
    res.json({ message: 'Task updated', task: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id, project_id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Task not found' });

    if (result.rows[0].project_id) await updateProjectProgress(result.rows[0].project_id);

    await logActivity(req.user.id, 'delete_task', 'task', req.params.id, null, req.ip);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { comment } = req.body;
    if (!comment) return res.status(400).json({ message: 'Comment is required' });

    const result = await pool.query(
      `INSERT INTO task_comments (task_id, user_id, comment) VALUES ($1, $2, $3) RETURNING *`,
      [req.params.id, req.user.id, comment]
    );

    res.status(201).json({ message: 'Comment added', comment: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['pending', 'in_progress', 'review', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Valid status required' });
    }

    let completedAt = null;
    if (status === 'completed') completedAt = new Date();

    const result = await pool.query(
      `UPDATE tasks SET status = $1, completed_at = COALESCE($2, completed_at) WHERE id = $3 RETURNING *`,
      [status, completedAt, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Task not found' });

    if (result.rows[0].project_id) await updateProjectProgress(result.rows[0].project_id);

    if (status === 'review' && result.rows[0].assigned_by && result.rows[0].assigned_by !== req.user.id) {
      await createNotification(
        result.rows[0].assigned_by,
        'New Task Submission Received',
        `${req.user.first_name} ${req.user.last_name} submitted "${result.rows[0].title}" for review.`,
        'task',
        null,
        'task',
        result.rows[0].id
      );
    } else if (status && result.rows[0].assigned_by && result.rows[0].assigned_by !== req.user.id) {
      await createNotification(
        result.rows[0].assigned_by,
        'Task Status Updated',
        `Task "${result.rows[0].title}" moved to ${status}.`,
        'task',
        null,
        'task',
        result.rows[0].id
      );
    }

    if (status === 'completed' && result.rows[0].assigned_to && result.rows[0].assigned_to !== req.user.id) {
      await createNotification(
        result.rows[0].assigned_to,
        'Task Approved',
        `Your task "${result.rows[0].title}" has been approved and marked completed.`,
        'success',
        null,
        'task',
        result.rows[0].id
      );
    }

    res.json({ message: 'Task status updated', task: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

async function updateProjectProgress(projectId) {
  try {
    const result = await pool.query(
      `SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = 'completed') as completed
       FROM tasks WHERE project_id = $1`,
      [projectId]
    );
    const { total, completed } = result.rows[0];
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    await pool.query('UPDATE projects SET progress = $1 WHERE id = $2', [progress, projectId]);
  } catch (error) {
    console.error('Error updating project progress:', error);
  }
}
