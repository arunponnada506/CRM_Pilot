const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Account extends BaseModel {
    constructor() {
        super('Accounts');
    }

    // Custom methods specific to Account
    async findByIndustry(industry) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Accounts WHERE Industry = ?',
                [industry]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByRevenueBracket(minRevenue, maxRevenue) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Accounts WHERE AnnualRevenue BETWEEN ? AND ?',
                [minRevenue, maxRevenue]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new Account();
