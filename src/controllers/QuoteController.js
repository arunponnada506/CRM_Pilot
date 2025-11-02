const Quote = require('../models/Quote');
const { validationResult } = require('express-validator');

class QuoteController {
    async getAllQuotes(req, res) {
        try {
            const quotes = await Quote.findAll();
            res.json(quotes);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching quotes', error: error.message });
        }
    }

    async getQuoteById(req, res) {
        try {
            const quote = await Quote.findById(req.params.id);
            if (!quote) {
                return res.status(404).json({ message: 'Quote not found' });
            }
            res.json(quote);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching quote', error: error.message });
        }
    }

    async getQuotesByOpportunity(req, res) {
        try {
            const quotes = await Quote.findByOpportunity(req.params.opportunityId);
            res.json(quotes);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching quotes by opportunity', error: error.message });
        }
    }

    async getQuotesWithProducts(req, res) {
        try {
            const quotes = await Quote.findWithProducts();
            res.json(quotes);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching quotes with products', error: error.message });
        }
    }

    async createQuote(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const quoteId = await Quote.create(req.body);
            res.status(201).json({ message: 'Quote created successfully', quoteId });
        } catch (error) {
            res.status(500).json({ message: 'Error creating quote', error: error.message });
        }
    }

    async updateQuote(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const result = await Quote.update(req.params.id, req.body);
            if (result === 0) {
                return res.status(404).json({ message: 'Quote not found' });
            }
            res.json({ message: 'Quote updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating quote', error: error.message });
        }
    }

    async deleteQuote(req, res) {
        try {
            const result = await Quote.delete(req.params.id);
            if (result === 0) {
                return res.status(404).json({ message: 'Quote not found' });
            }
            res.json({ message: 'Quote deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting quote', error: error.message });
        }
    }
}

module.exports = new QuoteController();
