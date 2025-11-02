const BaseModel = require('./BaseModel');
const bcrypt = require('bcrypt');

class User extends BaseModel {
    constructor() {
        super('users');
        console.log('User model initialized with table:', this.tableName);
        if (this.pool) {
            console.log('Database pool is initialized');
        } else {
            console.error('Database pool is NOT initialized');
        }
    }

    async findByUsername(username) {
        try {
            const sql = 'SELECT * FROM users WHERE username = ?';
            const values = [username];
            console.log('Looking up user by username:', username);
            console.log('SQL:', sql);
            console.log('Values:', values);

            // Test connection first
            console.log('Testing database connection...');
            const [testResult] = await this.pool.query('SELECT 1');
            console.log('Connection test result:', testResult);

            // Execute actual query
            console.log('Executing main query...');
            const [rows] = await this.pool.query(sql, values);
            
            console.log('Raw query result:', JSON.stringify(rows, null, 2));
            console.log('Number of rows found:', rows.length);
            
            if (rows.length > 0) {
                const user = rows[0];
                console.log('Found user:', {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role,
                    passwordLength: user.password ? user.password.length : 0
                });
                return user;
            } else {
                console.log('No user found with username:', username);
                return null;
            }
        } catch (error) {
            console.error('Error in findByUsername:', error);
            throw error;
        }
    }

    async findByEmail(email) {
        try {
            const [rows] = await this.pool.query(
                'SELECT * FROM users WHERE email = ?',
                [email]
            );
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    async create(userData) {
        try {
            console.log('Creating user with data:', { ...userData, password: '[REDACTED]' });
            // Hash password before storing
            const hashedPassword = await bcrypt.hash(userData.password, 10);
            
            const data = {
                ...userData,
                password: hashedPassword
            };

            const userId = await super.create(data);
            console.log('User created successfully with ID:', userId);
            return userId;
        } catch (error) {
            throw error;
        }
    }

    async update(id, userData) {
        try {
            const data = { ...userData };
            
            // If password is being updated, hash it
            if (data.password) {
                data.password = await bcrypt.hash(data.password, 10);
            }

            return await super.update(id, data);
        } catch (error) {
            throw error;
        }
    }

    async validatePassword(providedPassword, storedPassword) {
        console.log('Validating password:');
        console.log('- Provided:', providedPassword);
        console.log('- Stored hash:', storedPassword);
        const result = await bcrypt.compare(providedPassword, storedPassword);
        console.log('- Result:', result ? 'valid' : 'invalid');
        return result;
    }

    async updateLastLogin(userId) {
        try {
            await this.pool.query(
                'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
                [userId]
            );
        } catch (error) {
            console.error('Error updating last login:', error);
        }
    }

    async getAdmins() {
        try {
            const [rows] = await this.pool.query(
                'SELECT * FROM users WHERE is_admin = TRUE'
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new User();
