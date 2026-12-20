const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const LoginAttempt = require('../models/LoginAttempt');
const { authRequired, loadUser } = require('../middleware/auth');
const { cookieOptions, newCsrfToken } = require('../config/env');
const { rateLimit } = require('../middleware/security');

const router = express.Router();
const DUMMY_PASSWORD_HASH = '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxQZ/hNf8bDnjbK1SaAJhZ7cQ2K';

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      audience: 'editdesk-web',
      issuer: 'editdesk-api',
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
}

function establishSession(res, user) {
  const csrfToken = newCsrfToken();
  res.cookie('editdesk_session', signToken(user), cookieOptions(true));
  res.cookie('editdesk_csrf', csrfToken, cookieOptions(false));
  return csrfToken;
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  key: (req) => `${req.ip}:${String(req.body?.email || '').trim().toLowerCase()}`,
});

// Account lockout, backed by MongoDB so it holds across serverless
// instances (the in-memory authLimiter above is only a first line of
// defence per instance). 5 failed logins for an email within a 15-minute
// window lock that email for 15 minutes; the lock always auto-expires and
// a successful login clears the record. Failures are tracked for unknown
// emails too, so responses never reveal whether an account exists.
const LOCKOUT_MAX_FAILURES = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

// Production runs with autoIndex off (see config/db.js), so build the
// unique + TTL indexes explicitly, once per instance. Non-fatal: if index
// creation fails, lockout still works, just without TTL cleanup.
let loginAttemptIndexes = null;
function ensureLoginAttemptIndexes() {
  if (!loginAttemptIndexes) {
    loginAttemptIndexes = LoginAttempt.createIndexes().catch(() => {
      loginAttemptIndexes = null;
    });
  }
  return loginAttemptIndexes;
}

// Returns the lock expiry if this email is currently locked, else null.
// Fails open on a tracking error so a lockout-store problem can never
// block legitimate logins (the password check still runs).
async function lockedUntilFor(email) {
  try {
    await ensureLoginAttemptIndexes();
    const attempt = await LoginAttempt.findOne({ email }).lean();
    if (attempt?.lockedUntil && attempt.lockedUntil.getTime() > Date.now()) {
      return attempt.lockedUntil;
    }
  } catch {
    // fall through: not locked
  }
  return null;
}

async function recordFailedLogin(email, ip) {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + LOCKOUT_WINDOW_MS);
  const lockEnd = new Date(now.getTime() + LOCKOUT_DURATION_MS);
  const windowExpired = {
    $or: [
      { $eq: [{ $ifNull: ['$expiresAt', null] }, null] },
      { $lte: ['$expiresAt', now] },
    ],
  };
  try {
    await ensureLoginAttemptIndexes();
    await LoginAttempt.findOneAndUpdate(
      { email },
      [
        {
          $set: {
            email,
            ip: ip || '',
            failedCount: {
              $cond: [windowExpired, 1, { $add: [{ $ifNull: ['$failedCount', 0] }, 1] }],
            },
            lastFailedAt: now,
            expiresAt: { $cond: [windowExpired, windowEnd, '$expiresAt'] },
          },
        },
        {
          $set: {
            lockedUntil: {
              $cond: [
                { $gte: ['$failedCount', LOCKOUT_MAX_FAILURES] },
                lockEnd,
                { $ifNull: ['$lockedUntil', null] },
              ],
            },
            // Keep the record (via TTL) until the lock itself expires.
            expiresAt: {
              $cond: [{ $gte: ['$failedCount', LOCKOUT_MAX_FAILURES] }, lockEnd, '$expiresAt'],
            },
          },
        },
      ],
      { upsert: true }
    );
  } catch {
    // Tracking failure must not change the login response.
  }
}

async function clearFailedLogins(email) {
  try {
    await LoginAttempt.deleteOne({ email });
  } catch {
    // Record will expire via TTL regardless.
  }
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// POST /api/auth/register — public. New accounts are always clients;
// admin accounts are created via the seed script.
router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }
    if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be 12 to 128 characters' });
    }

    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      role: 'client',
    });

    return res.status(201).json({ csrfToken: establishSession(res, user), user: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/login — public.
router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!isValidEmail(email) || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const lockedUntil = await lockedUntilFor(normalizedEmail);
    if (lockedUntil) {
      // Same dummy compare as the unknown-email path, so a locked
      // response takes no less time than a normal failed login.
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      res.set('Retry-After', String(Math.ceil((lockedUntil.getTime() - Date.now()) / 1000)));
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      await recordFailedLogin(normalizedEmail, req.ip);
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      await recordFailedLogin(normalizedEmail, req.ip);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    await clearFailedLogins(normalizedEmail);
    return res.json({ csrfToken: establishSession(res, user), user: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me — who am I? Used by the client to restore sessions.
router.get('/me', authRequired, loadUser, (req, res) => {
  const csrfToken = newCsrfToken();
  res.cookie('editdesk_csrf', csrfToken, cookieOptions(false));
  return res.json({ csrfToken, user: req.user.toSafeJSON() });
});

router.post('/logout', (req, res) => {
  const { maxAge, ...options } = cookieOptions(true);
  res.clearCookie('editdesk_session', options);
  const { maxAge: csrfMaxAge, ...csrfOptions } = cookieOptions(false);
  res.clearCookie('editdesk_csrf', csrfOptions);
  return res.status(204).end();
});

module.exports = router;
