const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to load user data if available
const loadUser = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                req.user = decoded;
            } catch (error) {
                console.error('Token verification failed:', error.message);
                res.clearCookie('token');
            }
        }
        next();
    } catch (error) {
        console.error('Error loading user:', error);
        next();
    }
};

// Middleware to check if user is authenticated
const isAuthenticated = async (req, res, next) => {
    try {
        console.log('Checking authentication...');
        const token = req.cookies.token;

        if (!token) {
            console.log('No token found, redirecting to login');
            return res.redirect('/auth/login');
        }
        console.log('Token found, verifying...');

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('Token verified successfully for user:', decoded.username);
            req.user = decoded;
            next();
        } catch (error) {
            console.error('Token verification failed:', error.message);
            res.clearCookie('token');
            return res.redirect('/auth/login');
        }
    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).render('error', {
            message: 'Authentication error',
            error: error
        });
    }
};

// Middleware to check if user is an admin
const isAdmin = async (req, res, next) => {
    try {
        if (!req.user || !req.user.isAdmin) {
            return res.status(403).render('error', {
                message: 'Access Denied',
                error: { status: 403, stack: 'This action requires administrator privileges.' }
            });
        }
        next();
    } catch (error) {
        console.error('Authorization error:', error);
        res.status(500).render('error', {
            message: 'Authorization error',
            error: error
        });
    }
};

// Middleware to redirect authenticated users from auth pages
const redirectIfAuthenticated = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (token) {
            try {
                jwt.verify(token, process.env.JWT_SECRET);
                return res.redirect('/dashboard');
            } catch (error) {
                res.clearCookie('token');
            }
        }
        next();
    } catch (error) {
        console.error('Redirect error:', error);
        next();
    }
};

// Old loadUser function - not used anymore

module.exports = {
    isAuthenticated,
    isAdmin,
    redirectIfAuthenticated,
    loadUser
};
