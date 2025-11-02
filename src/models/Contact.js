const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Contact extends BaseModel {
    constructor() {
        super('Contacts');
    }

    // Custom methods specific to Contact
    async findByAccount(accountId) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Contacts WHERE AccountID = ?',
                [accountId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByEmail(email) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Contacts WHERE Email = ?',
                [email]
            );
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    async findByDepartment(department) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Contacts WHERE Department = ?',
                [department]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new Contact();
