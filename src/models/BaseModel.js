const mysql = require('mysql2/promise');
require('dotenv').config();

class BaseModel {
    constructor(tableName) {
        this.tableName = tableName;
        console.log('Initializing BaseModel with tableName:', tableName);
        try {
            console.log('Database config:', {
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                database: process.env.DB_NAME
            });
            this.pool = mysql.createPool({
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME,
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0
            });
            console.log('Database pool created successfully');
            
            // Test the connection immediately
            this.testConnection();
        } catch (error) {
            console.error('Error creating database pool:', error);
            throw error;
        }
    }

    async testConnection() {
        try {
            const connection = await this.pool.getConnection();
            console.log('Database connection test successful');
            const [result] = await connection.query('SELECT 1');
            console.log('Test query result:', result);
            connection.release();
        } catch (err) {
            console.error('Database connection test failed:', err);
        }
    }

    async count() {
        try {
            const [result] = await this.pool.query(`SELECT COUNT(*) as count FROM ${this.tableName}`);
            return result[0].count;
        } catch (error) {
            console.error(`Error counting records in ${this.tableName}:`, error);
            throw error;
        }
    }

    async search(query) {
        try {
            // Create an array to store the search conditions
            const searchConditions = [];
            const params = [];

            // Get all column names for the table
            const [columns] = await this.pool.query(`
                SELECT COLUMN_NAME, DATA_TYPE
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_NAME = ?
            `, [this.tableName]);

            // Build search conditions for each text/varchar column
            columns.forEach(column => {
                if (column.DATA_TYPE === 'varchar' || column.DATA_TYPE === 'text') {
                    searchConditions.push(`${column.COLUMN_NAME} LIKE ?`);
                    params.push(`%${query}%`);
                }
            });

            // If no searchable columns found, return empty array
            if (searchConditions.length === 0) {
                return [];
            }

            // Build and execute the search query
            const sql = `
                SELECT *
                FROM ${this.tableName}
                WHERE ${searchConditions.join(' OR ')}
                LIMIT 50
            `;

            const [results] = await pool.query(sql, params);
            return results;
        } catch (error) {
            console.error(`Search error in ${this.tableName}:`, error);
            throw error;
        }
    }

    async findAll() {
        try {
            console.log('Executing findAll query:', `SELECT * FROM ${this.tableName}`);
            const [rows] = await this.pool.query(`SELECT * FROM ${this.tableName}`);
            console.log('Found rows:', rows.length);
            return rows;
        } catch (error) {
            console.error('Error in findAll:', error);
            throw error;
        }
    }

    async findById(id) {
        try {
            const [rows] = await this.pool.query(`SELECT * FROM ${this.tableName} WHERE id = ?`, [id]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    async create(data) {
        try {
            const columns = Object.keys(data).join(', ');
            const placeholders = Object.keys(data).map(() => '?').join(', ');
            const values = Object.values(data);

            const [result] = await this.pool.query(
                `INSERT INTO ${this.tableName} (${columns}) VALUES (${placeholders})`,
                values
            );
            return result.insertId;
        } catch (error) {
            throw error;
        }
    }

    async update(id, data) {
        try {
            const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
            const values = [...Object.values(data), id];

            const [result] = await this.pool.query(
                `UPDATE ${this.tableName} SET ${setClause} WHERE id = ?`,
                values
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    async delete(id) {
        try {
            const [result] = await this.pool.query(
                `DELETE FROM ${this.tableName} WHERE id = ?`,
                [id]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = BaseModel;
