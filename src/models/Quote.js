const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Quote extends BaseModel {
    constructor() {
        super('Quotes');
    }

    // Custom methods specific to Quote
    async findByOpportunity(opportunityId) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Quotes WHERE OpportunityID = ?',
                [opportunityId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByStatus(status) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Quotes WHERE Status = ?',
                [status]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByDateRange(startDate, endDate) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Quotes WHERE ExpirationDate BETWEEN ? AND ?',
                [startDate, endDate]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findWithProducts() {
        try {
            const [rows] = await pool.query(`
                SELECT q.*, qp.ProductID, p.ProductName, qp.Quantity, qp.UnitPrice, qp.TotalPrice
                FROM Quotes q
                LEFT JOIN QuoteProducts qp ON q.QuoteID = qp.QuoteID
                LEFT JOIN Products p ON qp.ProductID = p.ProductID
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new Quote();
