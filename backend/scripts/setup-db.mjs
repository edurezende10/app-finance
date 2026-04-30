import fs from 'fs';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

// Helper to run a SQL file on a given pool
async function runFile(pool, filePath) {
  const sql = fs.readFileSync(filePath, { encoding: 'utf8' });
  await pool.query(sql);
  console.log(`✔ Executed ${filePath}`);
}

(async () => {
  try {
    console.log('🔧 Connecting to default database to ensure target DB exists...');
    // Connect to the default "postgres" database (ignore DB_NAME env)
    const defaultPool = new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: 'postgres',
    });

    // Create target DB if it does not exist
    const dbName = process.env.DB_NAME;
    const checkRes = await defaultPool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );
    if (checkRes.rowCount === 0) {
      console.log(`🗂️ Database "${dbName}" not found – creating it...`);
      await defaultPool.query(`CREATE DATABASE "${dbName}"`);
      console.log('✅ Database created');
    } else {
      console.log(`📂 Database "${dbName}" already exists`);
    }
    await defaultPool.end();

    // Now connect to the target database and run schema + seed
    const targetPool = new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: dbName,
    });

    console.log('🔧 Running schema (init.sql)…');
    await runFile(targetPool, 'init.sql');
    console.log('🔧 Running seed data (seed.sql)…');
    await runFile(targetPool, 'seed.sql');

    console.log('✅ Database ready with test user');
    await targetPool.end();
  } catch (err) {
    console.error('❌ Error during DB setup:', err);
  }
})();

