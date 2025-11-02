const KnowledgeArticle = require('../models/KnowledgeArticle');
const { validationResult } = require('express-validator');

class KnowledgeArticleController {
    async getAllArticles(req, res) {
        try {
            const articles = await KnowledgeArticle.findAll();
            res.json(articles);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching articles', error: error.message });
        }
    }

    async getArticleById(req, res) {
        try {
            const article = await KnowledgeArticle.findById(req.params.id);
            if (!article) {
                return res.status(404).json({ message: 'Article not found' });
            }
            res.json(article);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching article', error: error.message });
        }
    }

    async getArticlesByCategory(req, res) {
        try {
            const articles = await KnowledgeArticle.findByCategory(req.params.category);
            res.json(articles);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching articles by category', error: error.message });
        }
    }

    async getPublishedArticles(req, res) {
        try {
            const articles = await KnowledgeArticle.findPublished();
            res.json(articles);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching published articles', error: error.message });
        }
    }

    async searchArticles(req, res) {
        try {
            const articles = await KnowledgeArticle.searchByKeyword(req.query.keyword);
            res.json(articles);
        } catch (error) {
            res.status(500).json({ message: 'Error searching articles', error: error.message });
        }
    }

    async createArticle(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const articleId = await KnowledgeArticle.create(req.body);
            res.status(201).json({ message: 'Article created successfully', articleId });
        } catch (error) {
            res.status(500).json({ message: 'Error creating article', error: error.message });
        }
    }

    async updateArticle(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const result = await KnowledgeArticle.update(req.params.id, req.body);
            if (result === 0) {
                return res.status(404).json({ message: 'Article not found' });
            }
            res.json({ message: 'Article updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating article', error: error.message });
        }
    }

    async deleteArticle(req, res) {
        try {
            const result = await KnowledgeArticle.delete(req.params.id);
            if (result === 0) {
                return res.status(404).json({ message: 'Article not found' });
            }
            res.json({ message: 'Article deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting article', error: error.message });
        }
    }
}

module.exports = new KnowledgeArticleController();
