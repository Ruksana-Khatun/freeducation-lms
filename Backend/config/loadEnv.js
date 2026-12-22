import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Load Backend/.env before other backend modules read process.env.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
