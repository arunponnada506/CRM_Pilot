const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Entitlement extends BaseModel {
    constructor() {
        super('Entitlements');
    }

    // Custom methods specific to Entitlement
    async findByAccount(accountId) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Entitlements WHERE AccountID = ?',
                [accountId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findActive() {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Entitlements WHERE Status = "Active" AND EndDate >= CURDATE()'
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByType(type) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Entitlements WHERE Type = ?',
                [type]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findExpiringSoon(days = 30) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Entitlements WHERE Status = "Active" AND EndDate BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ? DAY)',
                [days]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new Entitlement();
