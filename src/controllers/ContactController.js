const Contact = require('../models/Contact');
const { validationResult } = require('express-validator');

// Get all contacts
exports.getAllContacts = async (req, res) => {
    try {
        const contacts = await Contact.findAll();
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching contacts', error: error.message });
    }
};

// Get contact by ID
exports.getContactById = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);
        if (!contact) {
            return res.status(404).json({ message: 'Contact not found' });
        }
        res.json(contact);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching contact', error: error.message });
    }
};

// Get contacts by account
exports.getContactsByAccount = async (req, res) => {
    try {
        const contacts = await Contact.findByAccount(req.params.accountId);
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching contacts by account', error: error.message });
    }
};

// Create a new contact
exports.createContact = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const contactId = await Contact.create(req.body);
        res.status(201).json({ message: 'Contact created successfully', contactId });
    } catch (error) {
        res.status(500).json({ message: 'Error creating contact', error: error.message });
    }
};

// Update a contact
exports.updateContact = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const result = await Contact.update(req.params.id, req.body);
        if (result === 0) {
            return res.status(404).json({ message: 'Contact not found' });
        }
        res.json({ message: 'Contact updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating contact', error: error.message });
    }
};

// Delete a contact
exports.deleteContact = async (req, res) => {
    try {
        const result = await Contact.delete(req.params.id);
        if (result === 0) {
            return res.status(404).json({ message: 'Contact not found' });
        }
        res.json({ message: 'Contact deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting contact', error: error.message });
    }
};
