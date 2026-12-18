import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const configDir = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(configDir, '..', '.env');

dotenv.config({ path: envPath });

const mongoUri = String(process.env.MONGODB_URI || '').trim();
const jwtSecret = String(process.env.JWT_SECRET || '').trim();

export const validateEnvironment = () => {
  const errors = [];

  if (!mongoUri || mongoUri.includes('<db_password>')) {
    errors.push('MONGODB_URI is missing or contains a <db_password> placeholder');
  }

  if (!jwtSecret) {
    errors.push('JWT_SECRET is missing');
  } else if (jwtSecret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      errors.push('JWT_SECRET must be at least 32 characters in production');
    } else {
      console.warn('⚠️  JWT_SECRET is shorter than 32 characters. Use a long random secret in production.');
    }
  }

  return { valid: errors.length === 0, errors };
};
