const Opportunity = require('../models/Opportunity');
const { validationResult } = require('express-validator');

class OpportunityController {
    async getAllOpportunities(req, res) {
        try {
            const opportunities = await Opportunity.findAll();
            res.json(opportunities);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching opportunities', error: error.message });
        }
    }

    async getOpportunityById(req, res) {
        try {
            const opportunity = await Opportunity.findById(req.params.id);
            if (!opportunity) {
                return res.status(404).json({ message: 'Opportunity not found' });
            }
            res.json(opportunity);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching opportunity', error: error.message });
        }
    }

    async getOpportunitiesByStage(req, res) {
        try {
            const opportunities = await Opportunity.findByStage(req.params.stage);
            res.json(opportunities);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching opportunities by stage', error: error.message });
        }
    }

    async getOpportunitiesByAccount(req, res) {
        try {
            const opportunities = await Opportunity.findByAccountId(req.params.accountId);
            res.json(opportunities);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching opportunities by account', error: error.message });
        }
    }

    async createOpportunity(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const opportunityId = await Opportunity.create(req.body);
            res.status(201).json({ message: 'Opportunity created successfully', opportunityId });
        } catch (error) {
            res.status(500).json({ message: 'Error creating opportunity', error: error.message });
        }
    }

    async updateOpportunity(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const result = await Opportunity.update(req.params.id, req.body);
            if (result === 0) {
                return res.status(404).json({ message: 'Opportunity not found' });
            }
            res.json({ message: 'Opportunity updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating opportunity', error: error.message });
        }
    }

    async deleteOpportunity(req, res) {
        try {
            const result = await Opportunity.delete(req.params.id);
            if (result === 0) {
                return res.status(404).json({ message: 'Opportunity not found' });
            }
            res.json({ message: 'Opportunity deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting opportunity', error: error.message });
        }
    }
}

module.exports = new OpportunityController();
