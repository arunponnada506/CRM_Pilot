const User = require('../models/User');
const { validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

class UserController {
    async login(req, res) {
        try {
            console.log('Login attempt for username:', req.body.username);
            const { username, password } = req.body;
            console.log('Finding user in database...');
            const user = await User.findByUsername(username);

            if (!user) {
                console.log('User not found:', username);
                if (req.headers['content-type'] === 'application/json') {
                    return res.status(401).json({ error: 'Invalid username or password' });
                }
                return res.render('auth/login', {
                    errors: [{ msg: 'Invalid username or password' }]
                });
            }
            console.log('User found, verifying password...');

            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                console.log('Invalid password for user:', username);
                if (req.headers['content-type'] === 'application/json') {
                    return res.status(401).json({ error: 'Invalid username or password' });
                }
                return res.render('auth/login', {
                    errors: [{ msg: 'Invalid username or password' }]
                });
            }
            console.log('Password verified successfully');

            // Create session
            req.session.user = {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            };

            // Generate JWT token
            const token = jwt.sign(
                { id: user.id, username: user.username, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            // Set cookie
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 24 * 60 * 60 * 1000 // 24 hours
            });

            if (req.headers['content-type'] === 'application/json') {
                return res.json({ 
                    message: 'Login successful',
                    user: {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        role: user.role
                    }
                });
            }

            res.redirect('/dashboard');
        } catch (error) {
            console.error('Login error:', error);
            res.render('auth/login', {
                errors: [{ msg: 'An error occurred during login' }]
            });
        }
    }

    async register(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.render('auth/register', {
                    errors: errors.array(),
                    user: req.body
                });
            }

            const { username, email, password } = req.body;

            // Check if username already exists
            const existingUsername = await User.findByUsername(username);
            if (existingUsername) {
                return res.render('auth/register', {
                    errors: [{ msg: 'Username already taken' }],
                    user: req.body
                });
            }

            // Check if email already exists
            const existingEmail = await User.findByEmail(email);
            if (existingEmail) {
                return res.render('auth/register', {
                    errors: [{ msg: 'Email already registered' }],
                    user: req.body
                });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create user
            const userId = await User.create({
                ...req.body,
                password: hashedPassword,
                role: 'user'
            });

            res.redirect('/auth/login');
        } catch (error) {
            console.error('Registration error:', error);
            res.render('auth/register', {
                errors: [{ msg: 'An error occurred during registration' }],
                user: req.body
            });
        }
    }

    async logout(req, res) {
        req.session.destroy((err) => {
            if (err) {
                console.error('Logout error:', err);
            }
            res.redirect('/auth/login');
        });
    }
    async getAllUsers(req, res) {
        try {
            const users = await User.findAll();
            // Remove password from response
            const sanitizedUsers = users.map(user => {
                const { password, ...userWithoutPassword } = user;
                return userWithoutPassword;
            });
            res.render('users/list', { users: sanitizedUsers });
        } catch (error) {
            console.error('Error fetching users:', error);
            res.status(500).render('error', { 
                message: 'Error fetching users',
                error: error
            });
        }
    }

    async getUserById(req, res) {
        try {
            const user = await User.findById(req.params.id);
            if (!user) {
                return res.status(404).render('error', { 
                    message: 'User not found',
                    error: { status: 404 }
                });
            }
            const { password, ...userWithoutPassword } = user;
            res.render('users/detail', { user: userWithoutPassword });
        } catch (error) {
            console.error('Error fetching user:', error);
            res.status(500).render('error', { 
                message: 'Error fetching user',
                error: error
            });
        }
    }

    async createUser(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.render('users/form', { 
                    errors: errors.array(),
                    user: req.body
                });
            }

            // Check if username or email already exists
            const existingUsername = await User.findByUsername(req.body.username);
            const existingEmail = await User.findByEmail(req.body.email);

            if (existingUsername) {
                return res.render('users/form', { 
                    errors: [{ msg: 'Username already taken' }],
                    user: req.body
                });
            }

            if (existingEmail) {
                return res.render('users/form', { 
                    errors: [{ msg: 'Email already registered' }],
                    user: req.body
                });
            }

            await User.create(req.body);
            res.redirect('/users');
        } catch (error) {
            console.error('Error creating user:', error);
            res.status(500).render('error', { 
                message: 'Error creating user',
                error: error
            });
        }
    }

    async updateUser(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.render('users/form', { 
                    errors: errors.array(),
                    user: { ...req.body, id: req.params.id }
                });
            }

            const userId = req.params.id;
            const existingUser = await User.findById(userId);

            if (!existingUser) {
                return res.status(404).render('error', { 
                    message: 'User not found',
                    error: { status: 404 }
                });
            }

            // Check for unique username/email only if they've changed
            if (req.body.username !== existingUser.username) {
                const existingUsername = await User.findByUsername(req.body.username);
                if (existingUsername) {
                    return res.render('users/form', { 
                        errors: [{ msg: 'Username already taken' }],
                        user: { ...req.body, id: userId }
                    });
                }
            }

            if (req.body.email !== existingUser.email) {
                const existingEmail = await User.findByEmail(req.body.email);
                if (existingEmail) {
                    return res.render('users/form', { 
                        errors: [{ msg: 'Email already registered' }],
                        user: { ...req.body, id: userId }
                    });
                }
            }

            await User.update(userId, req.body);
            res.redirect('/users');
        } catch (error) {
            console.error('Error updating user:', error);
            res.status(500).render('error', { 
                message: 'Error updating user',
                error: error
            });
        }
    }

    async deleteUser(req, res) {
        try {
            const userId = req.params.id;
            const user = await User.findById(userId);

            if (!user) {
                return res.status(404).render('error', { 
                    message: 'User not found',
                    error: { status: 404 }
                });
            }

            await User.delete(userId);
            res.redirect('/users');
        } catch (error) {
            console.error('Error deleting user:', error);
            res.status(500).render('error', { 
                message: 'Error deleting user',
                error: error
            });
        }
    }

    async login(req, res) {
        try {
            const { username, password } = req.body;
            const user = await User.findByUsername(username);

            if (!user || !(await User.validatePassword(password, user.password))) {
                return res.render('auth/login', {
                    errors: [{ msg: 'Invalid username or password' }]
                });
            }

            // Remove password from session data
            const { password: _, ...userWithoutPassword } = user;

            // Update last login timestamp
            await User.updateLastLogin(user.id);

            // Store user data in session
            req.session.user = userWithoutPassword;
            req.session.isLoggedIn = true;

            // If remember me is checked, set session cookie to expire in 30 days
            if (req.body['remember-me']) {
                req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
            }

            // Generate JWT token for API authentication
            const token = jwt.sign(
                { 
                    id: user.id, 
                    username: user.username,
                    isAdmin: user.is_admin 
                },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            // Store token in cookie
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production'
            });

            // Save session before redirecting
            req.session.save((err) => {
                if (err) {
                    console.error('Session save error:', err);
                    return res.status(500).render('error', {
                        message: 'Error during login',
                        error: err
                    });
                }
                res.redirect('/dashboard');
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).render('error', { 
                message: 'Error during login',
                error: error
            });
        }
    }

    logout(req, res) {
        // Clear session
        req.session.destroy((err) => {
            if (err) {
                console.error('Session destruction error:', err);
            }
            // Clear auth token
            res.clearCookie('token');
            // Clear session cookie
            res.clearCookie('crm_session_id');
            res.redirect('/login');
        });
    }

    showLoginForm(req, res) {
        // If user is already logged in, redirect to dashboard
        if (req.session.isLoggedIn) {
            return res.redirect('/dashboard');
        }
        res.render('auth/login');
    }

    showRegistrationForm(req, res) {
        // If user is already logged in, redirect to dashboard
        if (req.session.isLoggedIn) {
            return res.redirect('/dashboard');
        }
        res.render('auth/register');
    }
}

module.exports = new UserController();
