const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Case extends BaseModel {
    constructor() {
        super('Cases');
    }

    // Custom methods specific to Case
    async findByStatus(status) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Cases WHERE Status = ?',
                [status]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByPriority(priority) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Cases WHERE Priority = ?',
                [priority]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByAccountId(accountId) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Cases WHERE AccountID = ?',
                [accountId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByContactId(contactId) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Cases WHERE ContactID = ?',
                [contactId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new Case();
