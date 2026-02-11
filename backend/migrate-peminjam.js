const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('Adding nama_peminjam column to peminjaman table...');
    await connection.query('ALTER TABLE peminjaman ADD COLUMN nama_peminjam VARCHAR(100) AFTER user_id');
    
    console.log('Migrating existing data from users table...');
    await connection.query(`
      UPDATE peminjaman p
      JOIN users u ON p.user_id = u.id
      SET p.nama_peminjam = u.nama
      WHERE p.nama_peminjam IS NULL
    `);
    
    console.log('Migration successful!');
  } catch (error) {
    if (error.code === 'ER_DUP_COLUMN_NAME') {
      console.log('Column nama_peminjam already exists.');
    } else {
      console.error('Migration failed:', error);
    }
  } finally {
    await connection.end();
  }
}

migrate();
