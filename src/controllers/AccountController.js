const Account = require('../models/Account');
const { validationResult } = require('express-validator');

// Get all accounts
exports.getAllAccounts = async (req, res) => {
    try {
        const accounts = await Account.findAll();
        res.json(accounts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching accounts', error: error.message });
    }
};

// Get account by ID
exports.getAccountById = async (req, res) => {
    try {
        const account = await Account.findById(req.params.id);
        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }
        res.json(account);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching account', error: error.message });
    }
};

// Create a new account
exports.createAccount = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const accountId = await Account.create(req.body);
        res.status(201).json({ message: 'Account created successfully', accountId });
    } catch (error) {
        res.status(500).json({ message: 'Error creating account', error: error.message });
    }
};

// Update an account
exports.updateAccount = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const result = await Account.update(req.params.id, req.body);
        if (result === 0) {
            return res.status(404).json({ message: 'Account not found' });
        }
        res.json({ message: 'Account updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating account', error: error.message });
    }
};

// Delete an account
exports.deleteAccount = async (req, res) => {
    try {
        const result = await Account.delete(req.params.id);
        if (result === 0) {
            return res.status(404).json({ message: 'Account not found' });
        }
        res.json({ message: 'Account deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting account', error: error.message });
    }
};
