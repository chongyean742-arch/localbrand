import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const configDir = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(configDir, '..', '.env');

dotenv.config({ path: envPath });
