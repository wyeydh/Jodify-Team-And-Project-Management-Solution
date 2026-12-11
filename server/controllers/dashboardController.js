const pool = require('../config/db');

exports.getMyNotifications = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    const unreadCount = await pool.query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [req.user.id]
    );
    res.json({ notifications: result.rows, unreadCount: parseInt(unreadCount.rows[0].count) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.markRead = async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false',
      [req.user.id]
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const stats = {};

    if (req.user.role === 'admin') {
      const [employees, teamLeaders, departments, activeProjects, completedProjects, pendingTasks, recentActivities] = await Promise.all([
        pool.query("SELECT COUNT(*) FROM users WHERE role = 'employee'"),
        pool.query("SELECT COUNT(*) FROM users WHERE role = 'team_leader'"),
        pool.query("SELECT COUNT(*) FROM departments"),
        pool.query("SELECT COUNT(*) FROM projects WHERE status IN ('in_progress', 'planning')"),
        pool.query("SELECT COUNT(*) FROM projects WHERE status = 'completed'"),
        pool.query("SELECT COUNT(*) FROM tasks WHERE status IN ('pending', 'in_progress')"),
        pool.query(`SELECT al.*, u.first_name || ' ' || u.last_name as user_name
                    FROM activity_logs al LEFT JOIN users u ON al.user_id = u.id
                    ORDER BY al.created_at DESC LIMIT 10`),
      ]);

      // Monthly task stats for chart
      const monthlyStats = await pool.query(
        `SELECT DATE_TRUNC('month', created_at) as month,
         COUNT(*) as total,
         COUNT(*) FILTER (WHERE status = 'completed') as completed
         FROM tasks WHERE created_at >= NOW() - INTERVAL '6 months'
         GROUP BY DATE_TRUNC('month', created_at) ORDER BY month`
      );

      // Attendance overview
      const today = new Date().toISOString().split('T')[0];
      const [attendanceToday, projectStatusBreakdown, taskPriorityBreakdown, departmentBreakdown, taskSummary] = await Promise.all([
        pool.query(`SELECT status, COUNT(*) FROM attendance WHERE date = $1 GROUP BY status`, [today]),
        pool.query(`SELECT status, COUNT(*) FROM projects GROUP BY status`),
        pool.query(`SELECT priority, COUNT(*) FROM tasks GROUP BY priority`),
        pool.query(
          `SELECT d.name,
                  COUNT(DISTINCT t.id) as teams,
                  COUNT(DISTINCT tm.user_id) as members
           FROM departments d
           LEFT JOIN teams t ON t.department_id = d.id
           LEFT JOIN team_members tm ON tm.team_id = t.id
           GROUP BY d.id, d.name
           ORDER BY members DESC, d.name ASC`
        ),
        pool.query(
          `SELECT COUNT(*) as total,
                  COUNT(*) FILTER (WHERE status = 'completed') as completed
           FROM tasks`
        ),
      ]);

      const totalTasksAll = parseInt(taskSummary.rows[0]?.total || 0);
      const completedTasksAll = parseInt(taskSummary.rows[0]?.completed || 0);

      stats.totalEmployees = parseInt(employees.rows[0].count);
      stats.totalTeamLeaders = parseInt(teamLeaders.rows[0].count);
      stats.totalDepartments = parseInt(departments.rows[0].count);
      stats.activeProjects = parseInt(activeProjects.rows[0].count);
      stats.completedProjects = parseInt(completedProjects.rows[0].count);
      stats.pendingTasks = parseInt(pendingTasks.rows[0].count);
      stats.taskCompletionRate = totalTasksAll > 0 ? Math.round((completedTasksAll / totalTasksAll) * 100) : 0;
      stats.recentActivities = recentActivities.rows;
      stats.monthlyStats = monthlyStats.rows;
      stats.attendanceToday = attendanceToday.rows;
      stats.projectStatusBreakdown = projectStatusBreakdown.rows;
      stats.taskPriorityBreakdown = taskPriorityBreakdown.rows;
      stats.departmentBreakdown = departmentBreakdown.rows;
    } else if (req.user.role === 'team_leader') {
      const taskScope = `(assigned_by = $1 OR project_id IN (SELECT id FROM projects WHERE manager_id = $1))`;
      const [myProjects, myTeamMembers, taskCounts] = await Promise.all([
        pool.query("SELECT COUNT(*) FROM projects WHERE manager_id = $1", [req.user.id]),
        pool.query(`SELECT COUNT(DISTINCT tm.user_id) FROM team_members tm
                    JOIN teams t ON tm.team_id = t.id WHERE t.leader_id = $1`, [req.user.id]),
        pool.query(
          `SELECT
             COUNT(*) as total,
             COUNT(*) FILTER (WHERE status = 'pending') as pending,
             COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress,
             COUNT(*) FILTER (WHERE status = 'review') as review,
             COUNT(*) FILTER (WHERE status = 'completed') as completed
           FROM tasks WHERE ${taskScope}`,
          [req.user.id]
        ),
      ]);

      const tc = taskCounts.rows[0];
      stats.myProjects = parseInt(myProjects.rows[0].count);
      stats.totalProjects = stats.myProjects;
      stats.teamMembers = parseInt(myTeamMembers.rows[0].count);
      stats.assignedTasks = parseInt(tc.total);
      stats.totalTasks = stats.assignedTasks;
      stats.pendingTasks = parseInt(tc.pending);
      stats.inProgressTasks = parseInt(tc.in_progress);
      stats.pendingReview = parseInt(tc.review);
      stats.reviewTasks = stats.pendingReview;
      stats.completedTasks = parseInt(tc.completed);
    } else {
      const [myTasks, completedTasks, pendingTasks, myProjects] = await Promise.all([
        pool.query("SELECT COUNT(*) FROM tasks WHERE assigned_to = $1", [req.user.id]),
        pool.query("SELECT COUNT(*) FROM tasks WHERE assigned_to = $1 AND status = 'completed'", [req.user.id]),
        pool.query("SELECT COUNT(*) FROM tasks WHERE assigned_to = $1 AND status IN ('pending', 'in_progress')", [req.user.id]),
        pool.query(`SELECT COUNT(DISTINCT p.id) FROM projects p
                    LEFT JOIN project_members pm ON p.id = pm.project_id
                    LEFT JOIN team_members tm ON p.team_id = tm.team_id
                    WHERE pm.user_id = $1 OR tm.user_id = $1`, [req.user.id]),
      ]);

      stats.myTasks = parseInt(myTasks.rows[0].count);
      stats.completedTasks = parseInt(completedTasks.rows[0].count);
      stats.pendingTasks = parseInt(pendingTasks.rows[0].count);
      stats.myProjects = parseInt(myProjects.rows[0].count);
    }

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getActivityLogs = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT al.*, u.first_name || ' ' || u.last_name as user_name
       FROM activity_logs al LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC LIMIT 50`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
