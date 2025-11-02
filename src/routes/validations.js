const { body } = require('express-validator');

const validations = {
    account: [
        body('AccountName').notEmpty().trim().withMessage('Account name is required'),
        body('Industry').optional().trim(),
        body('AnnualRevenue').optional().isNumeric().withMessage('Annual revenue must be a number'),
        body('NumberOfEmployees').optional().isInt().withMessage('Number of employees must be an integer'),
        body('Website').optional().isURL().withMessage('Website must be a valid URL')
    ],

    contact: [
        body('FirstName').notEmpty().trim().withMessage('First name is required'),
        body('LastName').notEmpty().trim().withMessage('Last name is required'),
        body('Email').isEmail().withMessage('Must be a valid email address'),
        body('Phone').optional().matches(/^[0-9+\-() ]+$/).withMessage('Invalid phone number format'),
        body('AccountID').optional().isInt().withMessage('Account ID must be an integer')
    ],

    lead: [
        body('FirstName').notEmpty().trim().withMessage('First name is required'),
        body('LastName').notEmpty().trim().withMessage('Last name is required'),
        body('Company').notEmpty().trim().withMessage('Company is required'),
        body('Email').isEmail().withMessage('Must be a valid email address'),
        body('Status').isIn(['New', 'Contacted', 'Qualified', 'Lost']).withMessage('Invalid status')
    ],

    opportunity: [
        body('Name').notEmpty().trim().withMessage('Opportunity name is required'),
        body('AccountID').isInt().withMessage('Account ID is required'),
        body('Stage').isIn(['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'])
            .withMessage('Invalid stage'),
        body('Amount').isFloat().withMessage('Amount must be a number'),
        body('CloseDate').isDate().withMessage('Close date must be a valid date')
    ],

    case: [
        body('Subject').notEmpty().trim().withMessage('Subject is required'),
        body('Description').notEmpty().trim().withMessage('Description is required'),
        body('Status').isIn(['New', 'In Progress', 'On Hold', 'Resolved', 'Closed'])
            .withMessage('Invalid status'),
        body('Priority').isIn(['High', 'Medium', 'Low']).withMessage('Invalid priority'),
        body('AccountID').isInt().withMessage('Account ID is required')
    ],

    product: [
        body('ProductName').notEmpty().trim().withMessage('Product name is required'),
        body('UnitPrice').isFloat().withMessage('Unit price must be a number'),
        body('Description').optional().trim(),
        body('Category').notEmpty().trim().withMessage('Category is required'),
        body('IsActive').isBoolean().withMessage('IsActive must be a boolean')
    ],

    quote: [
        body('OpportunityID').isInt().withMessage('Opportunity ID is required'),
        body('Status').isIn(['Draft', 'Presented', 'Accepted', 'Rejected'])
            .withMessage('Invalid status'),
        body('ExpirationDate').isDate().withMessage('Expiration date must be a valid date'),
        body('TotalAmount').isFloat().withMessage('Total amount must be a number')
    ],

    knowledgeArticle: [
        body('Title').notEmpty().trim().withMessage('Title is required'),
        body('Content').notEmpty().trim().withMessage('Content is required'),
        body('Category').notEmpty().trim().withMessage('Category is required'),
        body('Status').isIn(['Draft', 'Review', 'Published']).withMessage('Invalid status')
    ],

    solution: [
        body('Title').notEmpty().trim().withMessage('Title is required'),
        body('Description').notEmpty().trim().withMessage('Description is required'),
        body('Status').isIn(['Draft', 'Review', 'Published']).withMessage('Invalid status'),
        body('ProductID').optional().isInt().withMessage('Product ID must be an integer')
    ],

    entitlement: [
        body('AccountID').isInt().withMessage('Account ID is required'),
        body('Type').notEmpty().trim().withMessage('Type is required'),
        body('StartDate').isDate().withMessage('Start date must be a valid date'),
        body('EndDate').isDate().withMessage('End date must be a valid date'),
        body('Status').isIn(['Active', 'Inactive', 'Expired']).withMessage('Invalid status')
    ]
};

module.exports = validations;
