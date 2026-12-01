import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables from backend/.env or root .env
const envPath = fs.existsSync(path.join(__dirname, '../backend/.env'))
  ? path.join(__dirname, '../backend/.env')
  : path.join(__dirname, '../.env');

dotenv.config({ path: envPath });

const useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1';
const ssl = useSsl
  ? {
      rejectUnauthorized: Boolean(process.env.DB_CA_CERT),
      ...(process.env.DB_CA_CERT
        ? { ca: process.env.DB_CA_CERT.replace(/\\n/g, '\n') }
        : {})
    }
  : undefined;

const dbName = process.env.DB_NAME || 'skillsync_db';

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  ...(ssl ? { ssl } : {}),
  multipleStatements: true
};

async function initDatabase() {
  console.log('🔄 Connecting to MySQL server at', `${dbConfig.host}:${dbConfig.port}...`);
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully.');

    const safeDbName = dbName.replace(/[^a-zA-Z0-9_]/g, '');

    // 1. Run Schema
    console.log(`📦 Executing database/schema.sql against ${safeDbName}...`);
    const schemaSql = fs
      .readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8')
      .replace(/\bskillsync_db\b/g, `\`${safeDbName}\``);
    await connection.query(schemaSql);
    console.log('✅ Schema tables created successfully.');

    // 2. Run Seed
    console.log(`🌱 Executing database/seed.sql against ${safeDbName}...`);
    const seedSql = fs
      .readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8')
      .replace(/\bskillsync_db\b/g, `\`${safeDbName}\``);
    await connection.query(seedSql);
    console.log('✅ Sample data seeded successfully.');

    // 3. Verify counts
    const [hCount] = await connection.query(`SELECT COUNT(*) AS total FROM \`${safeDbName}\`.HACKATHON`);
    const [sCount] = await connection.query(`SELECT COUNT(*) AS total FROM \`${safeDbName}\`.STUDENT`);
    const [tCount] = await connection.query(`SELECT COUNT(*) AS total FROM \`${safeDbName}\`.TEAM`);
    const [skCount] = await connection.query(`SELECT COUNT(*) AS total FROM \`${safeDbName}\`.SKILLS_DICTIONARY`);

    console.log('\n📊 Database Summary:');
    console.log(`   - Hackathons: ${hCount[0].total}`);
    console.log(`   - Students:   ${sCount[0].total}`);
    console.log(`   - Teams:      ${tCount[0].total}`);
    console.log(`   - Skills:     ${skCount[0].total}`);
    console.log('\n🎉 Database initialization finished successfully!\n');
  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
