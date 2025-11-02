const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Opportunity extends BaseModel {
    constructor() {
        super('Opportunities');
    }

    // Custom methods specific to Opportunity
    async findByStage(stage) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Opportunities WHERE Stage = ?',
                [stage]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByAccountId(accountId) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Opportunities WHERE AccountID = ?',
                [accountId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByDateRange(startDate, endDate) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Opportunities WHERE CloseDate BETWEEN ? AND ?',
                [startDate, endDate]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByAmountRange(minAmount, maxAmount) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Opportunities WHERE Amount BETWEEN ? AND ?',
                [minAmount, maxAmount]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findRecent(limit = 5) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Opportunities ORDER BY CreatedDate DESC LIMIT ?',
                [limit]
            );
            return rows;
        } catch (error) {
            console.error('Error finding recent opportunities:', error);
            throw error;
        }
    }
}

module.exports = new Opportunity();
