/**
 * Loads environment variables.
 * Priority: real process env > backend/.env > project-root .env.development.local
 * (the last one lets hosted dev environments inject shared project variables).
 */
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env.development.local') });

// A value may be a reference like "process.env.OTHER_NAME" (how the `_2` variables are set up),
// so references are followed to the variable that holds the real credential.
const REFERENCE = /^process\.env\.([A-Za-z_][A-Za-z0-9_]*)$/;

function resolve(name, seen = new Set()) {
  if (seen.has(name)) return '';
  seen.add(name);
  const value = (process.env[name] || '').trim();
  const match = value.match(REFERENCE);
  return match ? resolve(match[1], seen) : value;
}

const read = (name) => resolve(`${name}_2`) || resolve(name);

const jwtSecret = read('JWT_SECRET');

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: read('MONGODB_URI'),
  mongoUsername: read('MONGO_USERNAME'),
  jwtSecret: jwtSecret || 'dev-only-insecure-secret-change-me',
  jwtExpiresIn: '7d',
  razorpayKeyId: read('RAZORPAY_KEY_ID'),
  razorpayKeySecret: read('RAZORPAY_KEY_SECRET'),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  isProduction: process.env.NODE_ENV === 'production',
};

if (!jwtSecret) {
  if (env.isProduction) {
    throw new Error('JWT_SECRET must be set in production');
  }
  console.warn('[env] JWT_SECRET not set - using an insecure development secret.');
}
