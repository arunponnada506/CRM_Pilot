const Case = require('../models/Case');
const { validationResult } = require('express-validator');

class CaseController {
    async getAllCases(req, res) {
        try {
            const cases = await Case.findAll();
            res.json(cases);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching cases', error: error.message });
        }
    }

    async getCaseById(req, res) {
        try {
            const case_ = await Case.findById(req.params.id);
            if (!case_) {
                return res.status(404).json({ message: 'Case not found' });
            }
            res.json(case_);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching case', error: error.message });
        }
    }

    async getCasesByStatus(req, res) {
        try {
            const cases = await Case.findByStatus(req.params.status);
            res.json(cases);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching cases by status', error: error.message });
        }
    }

    async getCasesByPriority(req, res) {
        try {
            const cases = await Case.findByPriority(req.params.priority);
            res.json(cases);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching cases by priority', error: error.message });
        }
    }

    async getCasesByAccount(req, res) {
        try {
            const cases = await Case.findByAccountId(req.params.accountId);
            res.json(cases);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching cases by account', error: error.message });
        }
    }

    async createCase(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const caseId = await Case.create(req.body);
            res.status(201).json({ message: 'Case created successfully', caseId });
        } catch (error) {
            res.status(500).json({ message: 'Error creating case', error: error.message });
        }
    }

    async updateCase(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const result = await Case.update(req.params.id, req.body);
            if (result === 0) {
                return res.status(404).json({ message: 'Case not found' });
            }
            res.json({ message: 'Case updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating case', error: error.message });
        }
    }

    async deleteCase(req, res) {
        try {
            const result = await Case.delete(req.params.id);
            if (result === 0) {
                return res.status(404).json({ message: 'Case not found' });
            }
            res.json({ message: 'Case deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting case', error: error.message });
        }
    }
}

module.exports = new CaseController();
