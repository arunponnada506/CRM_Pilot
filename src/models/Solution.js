const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Solution extends BaseModel {
    constructor() {
        super('Solutions');
    }

    // Custom methods specific to Solution
    async findByStatus(status) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Solutions WHERE Status = ?',
                [status]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByProduct(productId) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Solutions WHERE ProductID = ?',
                [productId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findReviewed() {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Solutions WHERE IsReviewed = true'
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new Solution();
