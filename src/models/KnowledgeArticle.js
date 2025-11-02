const BaseModel = require('./BaseModel');
const pool = require('../config/database');

class KnowledgeArticle extends BaseModel {
    constructor() {
        super('KnowledgeArticles');
    }

    // Custom methods specific to KnowledgeArticle
    async findByCategory(category) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM KnowledgeArticles WHERE Category = ?',
                [category]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async findPublished() {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM KnowledgeArticles WHERE Status = "Published"'
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async searchByKeyword(keyword) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM KnowledgeArticles WHERE Title LIKE ? OR Content LIKE ?',
                [`%${keyword}%`, `%${keyword}%`]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new KnowledgeArticle();
