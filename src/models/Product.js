const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class Product extends BaseModel {
    constructor() {
        super('Products');
    }

    // Custom methods specific to Product
    async findByCategory(category) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Products WHERE Category = ?',
                [category]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findByPriceRange(minPrice, maxPrice) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Products WHERE UnitPrice BETWEEN ? AND ?',
                [minPrice, maxPrice]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findActive() {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM Products WHERE IsActive = true'
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new Product();
