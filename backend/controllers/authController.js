import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function issueToken(res, user) {
  const token = jwt.sign({ sub: user._id.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
  // httpOnly cookie as a secure transport; the token is also returned for the Bearer header.
  res.cookie('token', token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: SEVEN_DAYS_MS,
  });
  return token;
}

/** POST /api/auth/signup */
export async function signup(req, res, next) {
  try {
    const name = String(req.body.name ?? '').trim();
    const email = String(req.body.email ?? '').trim().toLowerCase();
    const password = String(req.body.password ?? '');
    const confirmPassword = req.body.confirmPassword;

    const errors = {};
    if (name.length < 2 || name.length > 60) errors.name = 'Name must be 2-60 characters.';
    if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';
    if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
    if (confirmPassword !== undefined && confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: Object.values(errors)[0], errors });
    }

    if (await User.exists({ email })) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: { email: 'Email already registered.' },
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash });
    const token = issueToken(res, user);

    res.status(201).json({ token, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
}

/** POST /api/auth/signin */
export async function signin(req, res, next) {
  try {
    const email = String(req.body.email ?? '').trim().toLowerCase();
    const password = String(req.body.password ?? '');

    if (!EMAIL_RE.test(email) || !password) {
      return res.status(400).json({ message: 'Enter your email and password.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    const valid = user && (await bcrypt.compare(password, user.passwordHash));
    if (!valid) return res.status(401).json({ message: 'Incorrect email or password.' });

    const token = issueToken(res, user);
    res.json({ token, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
}

/** POST /api/auth/logout */
export function logout(_req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
  });
  res.json({ message: 'Signed out.' });
}

/** GET /api/auth/me */
export function me(req, res) {
  res.json({ user: req.user.toPublic() });
}
