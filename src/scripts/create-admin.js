require('dotenv').config();
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function createAdmin() {
    const pool = await mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        // Hash password
        const password = await bcrypt.hash('admin', 10);
        
        // Delete existing admin if any
        await pool.execute('DELETE FROM users WHERE username = ?', ['admin']);
        
        // Create new admin
        await pool.execute(
            'INSERT INTO users (username, email, password, role, first_name, last_name) VALUES (?, ?, ?, ?, ?, ?)',
            ['admin', 'admin@example.com', password, 'admin', 'System', 'Administrator']
        );
        
        console.log('Admin user created successfully');
    } catch (error) {
        console.error('Error creating admin:', error);
    } finally {
        await pool.end();
    }
}

createAdmin();
