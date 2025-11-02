const Entitlement = require('../models/Entitlement');
const { validationResult } = require('express-validator');

class EntitlementController {
    async getAllEntitlements(req, res) {
        try {
            const entitlements = await Entitlement.findAll();
            res.json(entitlements);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching entitlements', error: error.message });
        }
    }

    async getEntitlementById(req, res) {
        try {
            const entitlement = await Entitlement.findById(req.params.id);
            if (!entitlement) {
                return res.status(404).json({ message: 'Entitlement not found' });
            }
            res.json(entitlement);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching entitlement', error: error.message });
        }
    }

    async getEntitlementsByAccount(req, res) {
        try {
            const entitlements = await Entitlement.findByAccount(req.params.accountId);
            res.json(entitlements);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching entitlements by account', error: error.message });
        }
    }

    async getActiveEntitlements(req, res) {
        try {
            const entitlements = await Entitlement.findActive();
            res.json(entitlements);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching active entitlements', error: error.message });
        }
    }

    async getExpiringSoonEntitlements(req, res) {
        try {
            const days = parseInt(req.query.days) || 30;
            const entitlements = await Entitlement.findExpiringSoon(days);
            res.json(entitlements);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching expiring entitlements', error: error.message });
        }
    }

    async createEntitlement(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const entitlementId = await Entitlement.create(req.body);
            res.status(201).json({ message: 'Entitlement created successfully', entitlementId });
        } catch (error) {
            res.status(500).json({ message: 'Error creating entitlement', error: error.message });
        }
    }

    async updateEntitlement(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const result = await Entitlement.update(req.params.id, req.body);
            if (result === 0) {
                return res.status(404).json({ message: 'Entitlement not found' });
            }
            res.json({ message: 'Entitlement updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating entitlement', error: error.message });
        }
    }

    async deleteEntitlement(req, res) {
        try {
            const result = await Entitlement.delete(req.params.id);
            if (result === 0) {
                return res.status(404).json({ message: 'Entitlement not found' });
            }
            res.json({ message: 'Entitlement deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting entitlement', error: error.message });
        }
    }
}

module.exports = new EntitlementController();
