import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import pool from '../db/pool.js';
import { hashPassword, comparePassword, signToken, verifyToken } from '../services/authService.js';

const router = Router();

// Brute-force protection on login: 10 attempts per 15 min per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: (req) => req.ip,
  skipSuccessfulRequests: true,
  handler: (_req, res) => res.status(429).json({ error: 'Too many login attempts. Try again in 15 minutes.' }),
});

function issueTokens(res, user) {
  const accessToken = signToken({ sub: user.id, email: user.email }, '15m');
  const refreshToken = signToken({ sub: user.id, type: 'refresh' }, '7d');
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return accessToken;
}

// POST /register
router.post('/register',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

    const { email, password } = req.body;
    try {
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) return res.status(409).json({ error: 'Email already in use' });

      const hashed = await hashPassword(password);
      const result = await pool.query(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
        [email, hashed]
      );
      const token = issueTokens(res, result.rows[0]);
      return res.status(201).json({ token, message: 'Account created' });
    } catch {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// POST /login
router.post('/login', loginLimiter,
  [
    body('email').notEmpty().withMessage('Email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

    const { email, password } = req.body;
    try {
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      const user = result.rows[0];
      if (!user || !(await comparePassword(password, user.password_hash))) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      const token = issueTokens(res, user);
      return res.status(200).json({ token });
    } catch {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// POST /refresh — exchange httpOnly refresh cookie for new access token
router.post('/refresh', (req, res) => {
  const rt = req.cookies?.refreshToken;
  if (!rt) return res.status(401).json({ error: 'No refresh token' });
  try {
    const payload = verifyToken(rt);
    if (payload.type !== 'refresh') return res.status(401).json({ error: 'Invalid token type' });
    const token = signToken({ sub: payload.sub }, '15m');
    return res.status(200).json({ token });
  } catch {
    res.clearCookie('refreshToken');
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
});

// GET /me — validate access token
router.get('/me', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  try {
    const payload = verifyToken(auth.slice(7));
    return res.status(200).json({ id: payload.sub, email: payload.email });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
});

// POST /logout
router.post('/logout', (_req, res) => {
  res.clearCookie('refreshToken');
  return res.status(200).json({ message: 'Logged out' });
});

export default router;
