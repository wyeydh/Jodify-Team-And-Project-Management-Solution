const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const jwksClient = require('jwks-rsa');
const pool = require('../config/db');
const { logActivity, notifyAdmins } = require('../utils/helpers');

const googleOAuthClient = new OAuth2Client();

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '365d',
  });
};

exports.getRegistrationStatus = (req, res) => {
  const enabled = process.env.ALLOW_PUBLIC_REGISTRATION !== 'false';
  res.json({ enabled });
};

exports.register = async (req, res) => {
  try {
    if (process.env.ALLOW_PUBLIC_REGISTRATION === 'false') {
      return res.status(403).json({ message: 'Public registration is currently disabled. Please contact an Admin.' });
    }

    const { first_name, last_name, email, password, role, position, phone } = req.body;
    if (role && role !== 'employee') {
      return res.status(403).json({
        message: 'Public registration is restricted to Employee accounts only. Admin and Team Leader accounts must be created by an Admin.'
      });
    }

    if (!first_name || !last_name || !email || !password) {
      return res.status(400).json({ message: 'First name, last name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existing = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1', [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const assignedRole = 'employee';
    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password, role, position, phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, first_name, last_name, email, role, phone, position, avatar, is_active, created_at`,
      [first_name.trim(), last_name.trim(), cleanEmail, hashedPassword, assignedRole, position || 'Team Member', phone || null]
    );

    const newUser = result.rows[0];
    const token = generateToken(newUser.id, newUser.role);
    await logActivity(newUser.id, 'register', 'user', newUser.id, { email: cleanEmail, role: assignedRole }, req.ip);
    await notifyAdmins(
      'New Employee Registered',
      `${newUser.first_name} ${newUser.last_name} (${cleanEmail}) registered as an Employee.`,
      'user',
      'user',
      newUser.id
    );

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: newUser
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await pool.query('SELECT * FROM users WHERE LOWER(email) = $1', [email.trim().toLowerCase()]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = result.rows[0];
    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is deactivated. Contact admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user.id, user.role);
    await logActivity(user.id, 'login', 'user', user.id, null, req.ip);

    const { password: _, ...userWithoutPassword } = user;
    res.json({ message: 'Login successful', token, user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, first_name, last_name, email, role, phone, avatar, position, is_active, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { first_name, last_name, phone, avatar } = req.body;
    const result = await pool.query(
      `UPDATE users SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name),
       phone = COALESCE($3, phone), avatar = COALESCE($4, avatar) WHERE id = $5
       RETURNING id, first_name, last_name, email, role, phone, avatar, position, is_active`,
      [first_name, last_name, phone, avatar, req.user.id]
    );
    res.json({ message: 'Profile updated', user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const result = await pool.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, result.rows[0].password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, req.user.id]);
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const MICROSOFT_CONSUMER_TENANT = '9188040d-6c67-4c5b-b112-36a304b66dad';

const createHttpError = (status, message, code) => {
  const err = new Error(message);
  err.status = status;
  if (code) err.code = code;
  return err;
};

const splitDisplayName = (name, email) => {
  const clean = (name || '').trim();
  if (!clean) {
    const localPart = (email || 'User').split('@')[0];
    return { firstName: localPart, lastName: '' };
  }
  const parts = clean.split(/\s+/);
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
};

const verifyGoogleIdToken = async (idToken) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw createHttpError(503, 'Google authentication is not configured on the server');
  }
  let payload;
  try {
    const ticket = await googleOAuthClient.verifyIdToken({
      idToken,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch (err) {
    throw createHttpError(401, 'Invalid or expired Google identity token');
  }

  if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
    throw createHttpError(401, 'Google account email must be verified');
  }

  const fallbackNames = splitDisplayName(payload.name, payload.email);
  return {
    provider: 'google',
    subject: payload.sub,
    email: payload.email.toLowerCase().trim(),
    firstName: payload.given_name || fallbackNames.firstName,
    lastName: payload.family_name ?? fallbackNames.lastName,
    avatar: payload.picture || null,
  };
};

const verifyMicrosoftIdToken = async (idToken) => {
  const clientId = process.env.MICROSOFT_CLIENT_ID;
  const configuredTenant = (process.env.MICROSOFT_TENANT_ID || 'common').trim();
  if (!clientId) {
    throw createHttpError(503, 'Microsoft authentication is not configured on the server');
  }

  const decoded = jwt.decode(idToken, { complete: true });
  if (!decoded || !decoded.header || !decoded.header.kid || !decoded.payload) {
    throw createHttpError(401, 'Invalid Microsoft identity token format');
  }

  const tokenTid = decoded.payload.tid;
  if (!tokenTid) {
    throw createHttpError(401, 'Microsoft token is missing tenant identifier');
  }

  if (configuredTenant === 'consumers' && tokenTid !== MICROSOFT_CONSUMER_TENANT) {
    throw createHttpError(401, 'Microsoft token tenant is not allowed');
  }
  if (configuredTenant === 'organizations' && tokenTid === MICROSOFT_CONSUMER_TENANT) {
    throw createHttpError(401, 'Personal Microsoft accounts are not allowed for this tenant');
  }
  if (
    configuredTenant !== 'common' &&
    configuredTenant !== 'organizations' &&
    configuredTenant !== 'consumers' &&
    tokenTid !== configuredTenant
  ) {
    throw createHttpError(401, 'Microsoft token belongs to an unauthorized tenant');
  }

  const jwksTenant = configuredTenant === 'consumers' ? MICROSOFT_CONSUMER_TENANT : tokenTid;
  const client = jwksClient({
    jwksUri: `https://login.microsoftonline.com/${jwksTenant}/discovery/v2.0/keys`,
    cache: true,
    rateLimit: true,
  });

  let signingKey;
  try {
    const key = await client.getSigningKey(decoded.header.kid);
    signingKey = key.getPublicKey();
  } catch (err) {
    throw createHttpError(401, 'Unable to verify Microsoft token signing key');
  }

  let verified;
  try {
    verified = jwt.verify(idToken, signingKey, {
      algorithms: ['RS256'],
      audience: clientId,
      issuer: `https://login.microsoftonline.com/${tokenTid}/v2.0`,
    });
  } catch (err) {
    throw createHttpError(401, 'Invalid or expired Microsoft identity token');
  }

  const subject = verified.sub || verified.oid;
  const rawEmail = verified.email || verified.preferred_username || '';
  const email = rawEmail.toLowerCase().trim();
  if (!subject || !email) {
    throw createHttpError(401, 'Microsoft account did not provide a valid email or subject');
  }

  const names = splitDisplayName(verified.name, email);
  return {
    provider: 'microsoft',
    subject,
    email,
    firstName: verified.given_name || names.firstName,
    lastName: verified.family_name ?? names.lastName,
    avatar: null,
  };
};

const formatUserResponse = (u) => ({
  id: u.id,
  first_name: u.first_name,
  last_name: u.last_name,
  email: u.email,
  role: u.role,
  phone: u.phone,
  avatar: u.avatar,
  position: u.position,
  is_active: u.is_active,
});

const resolveOAuthLogin = async (profile) => {
  const existingLink = await pool.query(
    `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.phone, u.avatar, u.position, u.is_active
     FROM user_auth_accounts ua
     JOIN users u ON u.id = ua.user_id
     WHERE ua.provider = $1 AND ua.provider_subject = $2`,
    [profile.provider, profile.subject]
  );

  if (existingLink.rows.length > 0) {
    const user = existingLink.rows[0];
    if (!user.is_active) {
      throw createHttpError(403, 'Account is deactivated. Contact your administrator.');
    }
    await pool.query(
      `UPDATE user_auth_accounts SET provider_email = $1, avatar = COALESCE($2, avatar)
       WHERE provider = $3 AND provider_subject = $4`,
      [profile.email, profile.avatar, profile.provider, profile.subject]
    );
    return user;
  }

  const emailMatch = await pool.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [profile.email]);
  if (emailMatch.rows.length > 0) {
    throw createHttpError(
      409,
      'An account with this email already exists. Please sign in with your password first and link this provider from your profile.',
      'ACCOUNT_LINK_REQUIRED'
    );
  }

  const allowPublicReg = process.env.ALLOW_PUBLIC_REGISTRATION !== 'false';
  if (!allowPublicReg) {
    throw createHttpError(403, 'Public registration is disabled. Contact your administrator to create an account.');
  }

  const dbClient = await pool.connect();
  try {
    await dbClient.query('BEGIN');
    const randomPassword = crypto.randomBytes(32).toString('hex');
    const hashedPassword = await bcrypt.hash(randomPassword, 12);

    const newUserResult = await dbClient.query(
      `INSERT INTO users (first_name, last_name, email, password, role, avatar)
       VALUES ($1, $2, $3, $4, 'employee', $5)
       RETURNING id, first_name, last_name, email, role, phone, avatar, position, is_active`,
      [profile.firstName, profile.lastName || '', profile.email, hashedPassword, profile.avatar]
    );
    const createdUser = newUserResult.rows[0];

    await dbClient.query(
      `INSERT INTO user_auth_accounts (user_id, provider, provider_subject, provider_email, avatar)
       VALUES ($1, $2, $3, $4, $5)`,
      [createdUser.id, profile.provider, profile.subject, profile.email, profile.avatar]
    );
    await dbClient.query('COMMIT');
    return createdUser;
  } catch (err) {
    await dbClient.query('ROLLBACK');
    throw err;
  } finally {
    dbClient.release();
  }
};

exports.googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ message: 'Google ID token is required' });
    }
    const profile = await verifyGoogleIdToken(idToken);
    const user = await resolveOAuthLogin(profile);
    const token = generateToken(user.id, user.role);

    res.json({
      message: 'Login successful',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error('Google OAuth error:', error);
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Google authentication failed', code: error.code });
  }
};

exports.microsoftLogin = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ message: 'Microsoft ID token is required' });
    }
    const profile = await verifyMicrosoftIdToken(idToken);
    const user = await resolveOAuthLogin(profile);
    const token = generateToken(user.id, user.role);

    res.json({
      message: 'Login successful',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error('Microsoft OAuth error:', error);
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Microsoft authentication failed', code: error.code });
  }
};

exports.linkOAuthProvider = async (req, res) => {
  try {
    const { provider, idToken } = req.body;
    if (!provider || !idToken) {
      return res.status(400).json({ message: 'Provider and ID token are required' });
    }

    let profile;
    if (provider === 'google') {
      profile = await verifyGoogleIdToken(idToken);
    } else if (provider === 'microsoft') {
      profile = await verifyMicrosoftIdToken(idToken);
    } else {
      return res.status(400).json({ message: 'Unsupported OAuth provider' });
    }

    const existing = await pool.query(
      'SELECT user_id FROM user_auth_accounts WHERE provider = $1 AND provider_subject = $2',
      [profile.provider, profile.subject]
    );
    if (existing.rows.length > 0 && existing.rows[0].user_id !== req.user.id) {
      return res.status(409).json({ message: 'This social account is already linked to a different user' });
    }

    await pool.query(
      `INSERT INTO user_auth_accounts (user_id, provider, provider_subject, provider_email, avatar)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (provider, provider_subject) DO NOTHING`,
      [req.user.id, profile.provider, profile.subject, profile.email, profile.avatar]
    );

    res.json({ message: `${provider} account linked successfully` });
  } catch (error) {
    console.error('Link OAuth provider error:', error);
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Failed to link OAuth account' });
  }
};
