import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, '../../.env') });

const useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1';
const ssl = useSsl
  ? {
      rejectUnauthorized: Boolean(process.env.DB_CA_CERT),
      ...(process.env.DB_CA_CERT
        ? { ca: process.env.DB_CA_CERT.replace(/\\n/g, '\n') }
        : {})
    }
  : undefined;

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'skillsync_db',
  ...(ssl ? { ssl } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test connection on startup when running as a standalone server
if (!process.env.VERCEL) {
  (async () => {
    try {
      const connection = await pool.getConnection();
      console.log('✅ Connected to MySQL database:', process.env.DB_NAME || 'skillsync_db');
      connection.release();
    } catch (err) {
      console.error('❌ MySQL Connection Failed:', err.message);
    }
  })();
}

export default pool;
