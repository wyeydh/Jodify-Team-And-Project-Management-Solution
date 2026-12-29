const fs = require('fs');
const path = require('path');
const { Client, Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'root',
};

const targetDb = process.env.DB_NAME || 'jodify1';

async function initDatabase() {
  console.log(`🔌 Checking PostgreSQL connection as "${dbConfig.user}" on ${dbConfig.host}:${dbConfig.port}...`);

  // Step 1: Connect to default 'postgres' database to ensure target database exists
  const rootClient = new Client({
    ...dbConfig,
    database: 'postgres',
  });

  try {
    await rootClient.connect();
    const checkDb = await rootClient.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [targetDb]
    );

    if (checkDb.rows.length === 0) {
      console.log(`📦 Database "${targetDb}" does not exist. Creating it automatically now...`);
      await rootClient.query(`CREATE DATABASE "${targetDb}"`);
      console.log(`✅ Database "${targetDb}" created successfully.`);
    } else {
      console.log(`ℹ️ Database "${targetDb}" ready.`);
    }
  } catch (err) {
    console.error('❌ Failed to verify/create database:', err.message);
    throw err;
  } finally {
    try { await rootClient.end(); } catch {}
  }

  // Step 2: Connect to target database and run schema & seed
  const pool = new Pool({
    ...dbConfig,
    database: targetDb,
  });

  const client = await pool.connect();
  try {
    // Check if users table already exists so we don't drop existing user data unnecessarily
    const tableCheck = await client.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'users'
    `);

    if (tableCheck.rows.length === 0) {
      console.log(`⚙️ Creating database schema and tables...`);
      const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
      await client.query(schema);
      console.log('✅ Database schema created successfully');
    } else {
      // Ensure notifications table and user_auth_accounts table exist with latest columns & indexes
      await client.query(`
        ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_entity_type VARCHAR(50);
        ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_entity_id UUID;
        ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
        ALTER TABLE notifications ADD CONSTRAINT notifications_type_check
          CHECK (type IN ('info', 'success', 'warning', 'error', 'task', 'leave', 'project', 'user'));
        CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_notifications_entity ON notifications(related_entity_type, related_entity_id);

        CREATE TABLE IF NOT EXISTS user_auth_accounts (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          provider VARCHAR(30) NOT NULL CHECK (provider IN ('google', 'microsoft')),
          provider_subject VARCHAR(255) NOT NULL,
          provider_email VARCHAR(255),
          avatar VARCHAR(500),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(provider, provider_subject)
        );
        CREATE INDEX IF NOT EXISTS idx_user_auth_accounts_user ON user_auth_accounts(user_id);
        CREATE INDEX IF NOT EXISTS idx_user_auth_accounts_provider ON user_auth_accounts(provider, provider_subject);
      `);
    }

    // Seed default users if they don't exist
    const hashedPassword = await bcrypt.hash('admin123', 12);
    await client.query(
      `INSERT INTO users (first_name, last_name, email, password, role, position)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING`,
      ['Admin', 'User', 'admin@jodify.com', hashedPassword, 'admin', 'System Administrator']
    );

    const tlPassword = await bcrypt.hash('leader123', 12);
    await client.query(
      `INSERT INTO users (first_name, last_name, email, password, role, position)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING`,
      ['Sarah', 'Johnson', 'sarah@jodify.com', tlPassword, 'team_leader', 'Senior Team Lead']
    );

    const empPassword = await bcrypt.hash('employee123', 12);
    const employees = [
      ['John', 'Doe', 'john@jodify.com', 'Frontend Developer'],
      ['Jane', 'Smith', 'jane@jodify.com', 'Backend Developer'],
      ['Mike', 'Wilson', 'mike@jodify.com', 'UI/UX Designer'],
      ['Emily', 'Brown', 'emily@jodify.com', 'QA Engineer'],
      ['David', 'Lee', 'david@jodify.com', 'DevOps Engineer'],
    ];

    for (const [fn, ln, email, pos] of employees) {
      await client.query(
        `INSERT INTO users (first_name, last_name, email, password, role, position)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (email) DO NOTHING`,
        [fn, ln, email, empPassword, 'employee', pos]
      );
    }

    // Seed departments if empty
    const deptCount = await client.query('SELECT COUNT(*) FROM departments');
    if (parseInt(deptCount.rows[0].count) === 0) {
      const depts = [
        ['Engineering', 'Software development and engineering'],
        ['Design', 'UI/UX and product design'],
        ['Quality Assurance', 'Testing and quality assurance'],
        ['DevOps', 'Infrastructure and deployment'],
      ];
      for (const [name, desc] of depts) {
        await client.query(
          `INSERT INTO departments (name, description) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [name, desc]
        );
      }
    }

    // Seed team if empty
    const teamCount = await client.query('SELECT COUNT(*) FROM teams');
    if (parseInt(teamCount.rows[0].count) === 0) {
      const deptResult = await client.query(`SELECT id FROM departments WHERE name = 'Engineering'`);
      const leaderResult = await client.query(`SELECT id FROM users WHERE email = 'sarah@jodify.com'`);

      if (deptResult.rows.length > 0 && leaderResult.rows.length > 0) {
        const teamResult = await client.query(
          `INSERT INTO teams (name, description, department_id, leader_id)
           VALUES ($1, $2, $3, $4)
           RETURNING id`,
          ['Core Dev Team', 'Main product development team', deptResult.rows[0].id, leaderResult.rows[0].id]
        );

        if (teamResult.rows.length > 0) {
          const teamId = teamResult.rows[0].id;
          const memberEmails = ['john@jodify.com', 'jane@jodify.com', 'mike@jodify.com'];
          for (const email of memberEmails) {
            const userRes = await client.query(`SELECT id FROM users WHERE email = $1`, [email]);
            if (userRes.rows.length > 0) {
              await client.query(
                `INSERT INTO team_members (team_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                [teamId, userRes.rows[0].id]
              );
            }
          }

          const projectResult = await client.query(
            `INSERT INTO projects (name, description, start_date, end_date, manager_id, team_id, status, progress, priority)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id`,
            [
              'Jodify SaaS Platform',
              'Build the Jodify employee & project management platform',
              '2024-01-01',
              '2024-06-30',
              leaderResult.rows[0].id,
              teamId,
              'in_progress',
              55,
              'high',
            ]
          );

          if (projectResult.rows.length > 0) {
            const projectId = projectResult.rows[0].id;
            const johnRes = await client.query(`SELECT id FROM users WHERE email = 'john@jodify.com'`);
            const janeRes = await client.query(`SELECT id FROM users WHERE email = 'jane@jodify.com'`);

            const tasks = [
              ['Design Dashboard UI', 'Create the main Jodify dashboard layout', johnRes.rows[0]?.id, 'high', 'in_progress'],
              ['Build Auth API', 'Implement JWT authentication & RBAC', janeRes.rows[0]?.id, 'urgent', 'completed'],
              ['Create Database Schema', 'Design and implement normalized PostgreSQL schema', janeRes.rows[0]?.id, 'high', 'completed'],
              ['Implement Task Board', 'Build drag-and-drop Kanban task management', johnRes.rows[0]?.id, 'medium', 'pending'],
              ['Write Unit Tests', 'Create test suite for API endpoints', janeRes.rows[0]?.id, 'medium', 'pending'],
            ];

            for (const [title, desc, assignee, priority, status] of tasks) {
              if (assignee) {
                await client.query(
                  `INSERT INTO tasks (title, description, project_id, assigned_to, assigned_by, priority, status, start_date, due_date)
                   VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_DATE, CURRENT_DATE + INTERVAL '14 days')`,
                  [title, desc, projectId, assignee, leaderResult.rows[0].id, priority, status]
                );
              }
            }
          }
        }
      }
    }

    console.log('🎉 Jodify Database & Demo records verified and ready!');
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

if (require.main === module) {
  initDatabase().catch(() => process.exit(1));
}

module.exports = initDatabase;
