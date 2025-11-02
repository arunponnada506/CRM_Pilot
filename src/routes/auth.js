const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const AuthController = require('../controllers/AuthController');
const { isAuthenticated, isAdmin, redirectIfAuthenticated } = require('../middleware/auth');

// Login routes
router.get('/login', redirectIfAuthenticated, AuthController.showLoginForm);
router.post('/login', redirectIfAuthenticated, AuthController.login);

// Register routes
router.get('/register', redirectIfAuthenticated, AuthController.showRegisterForm);
router.post('/register', redirectIfAuthenticated, [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], AuthController.register);

// Logout route
router.get('/logout', isAuthenticated, AuthController.logout);

// Validation middleware
const validateUser = [
    body('username')
        .trim()
        .isLength({ min: 3 })
        .withMessage('Username must be at least 3 characters long')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers and underscores'),
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please enter a valid email address'),
    body('password')
        .if((value, { req }) => !req.params.id || value) // Only validate if it's a new user or password is being changed
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('first_name')
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters long'),
    body('last_name')
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters long'),
];

// User management routes (authentication required)
router.get('/users', isAuthenticated, isAdmin, AuthController.getAllUsers);
router.get('/users/new', isAuthenticated, isAdmin, (req, res) => res.render('users/form', { user: {} }));
router.post('/users', isAuthenticated, isAdmin, validateUser, AuthController.createUser);
router.get('/users/:id', isAuthenticated, isAdmin, AuthController.getUserById);
router.get('/users/:id/edit', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).render('error', { 
                message: 'User not found',
                error: { status: 404 }
            });
        }
        res.render('users/form', { user });
    } catch (error) {
        res.status(500).render('error', {
            message: 'Error fetching user',
            error: error
        });
    }
});
router.post('/users/:id', isAuthenticated, isAdmin, validateUser, AuthController.updateUser);
router.post('/users/:id/delete', isAuthenticated, isAdmin, AuthController.deleteUser);

module.exports = router;
