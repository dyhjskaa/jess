const mysql = require('mysql2/promise');
require('dotenv').config();

async function updatePasswords() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  const hash = '$2a$10$ThjZrcpithqpzlSAuAh6DOYiZYAhvW7QTk0tz7lW7AqzWOHSxjfKq';
  await connection.execute('UPDATE users SET password = ?', [hash]);
  console.log('Passwords updated successfully');
  await connection.end();
}

updatePasswords().catch(console.error);
