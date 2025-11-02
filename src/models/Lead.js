const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Lead extends BaseModel {
    constructor() {
        super('Leads');
    }

    // Custom methods specific to Lead
    async findByStatus(status) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Leads WHERE Status = ?',
                [status]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findBySource(source) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Leads WHERE LeadSource = ?',
                [source]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByIndustry(industry) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Leads WHERE Industry = ?',
                [industry]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new Lead();
