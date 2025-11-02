const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

// Import controllers
const AccountController = require('../controllers/AccountController');
const ContactController = require('../controllers/ContactController');

// Middleware to add user tracking to requests
const addUserTracking = (req, res, next) => {
    if (req.user) {
        req.body.created_by_user_id = req.body.created_by_user_id || req.user.id;
        req.body.updated_by_user_id = req.user.id;
    }
    next();
};

// Validation rules
const validateAccount = [
    body('AccountName').notEmpty().trim().withMessage('Account name is required'),
    body('Industry').optional().trim(),
    body('AnnualRevenue').optional().isNumeric().withMessage('Annual revenue must be a number'),
    body('NumberOfEmployees').optional().isInt().withMessage('Number of employees must be an integer'),
    body('Website').optional().isURL().withMessage('Website must be a valid URL')
];

const validateContact = [
    body('FirstName').notEmpty().trim().withMessage('First name is required'),
    body('LastName').notEmpty().trim().withMessage('Last name is required'),
    body('Email').isEmail().withMessage('Must be a valid email address'),
    body('Phone').optional().matches(/^[0-9+\-() ]+$/).withMessage('Invalid phone number format'),
    body('AccountID').optional().isInt().withMessage('Account ID must be an integer')
];
// Account routes
router.get('/accounts', AccountController.getAllAccounts);
router.get('/accounts/:id', AccountController.getAccountById);
router.post('/accounts', addUserTracking, validateAccount, AccountController.createAccount);
router.put('/accounts/:id', addUserTracking, validateAccount, AccountController.updateAccount);
router.delete('/accounts/:id', AccountController.deleteAccount);

// Contact routes
router.get('/contacts', ContactController.getAllContacts);
router.get('/contacts/:id', ContactController.getContactById);
router.post('/contacts', addUserTracking, validateContact, ContactController.createContact);
router.put('/contacts/:id', addUserTracking, validateContact, ContactController.updateContact);
router.delete('/contacts/:id', ContactController.deleteContact);



module.exports = router;
