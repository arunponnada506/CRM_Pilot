const Lead = require('../models/Lead');
const { validationResult } = require('express-validator');

class LeadController {
    async getAllLeads(req, res) {
        try {
            const leads = await Lead.findAll();
            res.json(leads);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching leads', error: error.message });
        }
    }

    async getLeadById(req, res) {
        try {
            const lead = await Lead.findById(req.params.id);
            if (!lead) {
                return res.status(404).json({ message: 'Lead not found' });
            }
            res.json(lead);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching lead', error: error.message });
        }
    }

    async getLeadsByStatus(req, res) {
        try {
            const leads = await Lead.findByStatus(req.params.status);
            res.json(leads);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching leads by status', error: error.message });
        }
    }

    async getLeadsBySource(req, res) {
        try {
            const leads = await Lead.findBySource(req.params.source);
            res.json(leads);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching leads by source', error: error.message });
        }
    }

    async createLead(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const leadId = await Lead.create(req.body);
            res.status(201).json({ message: 'Lead created successfully', leadId });
        } catch (error) {
            res.status(500).json({ message: 'Error creating lead', error: error.message });
        }
    }

    async updateLead(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const result = await Lead.update(req.params.id, req.body);
            if (result === 0) {
                return res.status(404).json({ message: 'Lead not found' });
            }
            res.json({ message: 'Lead updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating lead', error: error.message });
        }
    }

    async deleteLead(req, res) {
        try {
            const result = await Lead.delete(req.params.id);
            if (result === 0) {
                return res.status(404).json({ message: 'Lead not found' });
            }
            res.json({ message: 'Lead deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting lead', error: error.message });
        }
    }
}

module.exports = new LeadController();
