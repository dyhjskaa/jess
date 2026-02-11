const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Connected to database:', process.env.DB_NAME);

        const [users] = await connection.execute('SELECT id, username, role FROM users');
        console.log('Users found:', users.length);
        console.table(users);

        await connection.end();
    } catch (error) {
        console.error('Database connection error:', error.message);
    }
}

checkDatabase();
