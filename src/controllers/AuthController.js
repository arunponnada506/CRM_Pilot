const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Login page
exports.showLoginForm = (req, res) => {
    res.render('auth/login', {
        message: req.query.message
    });
};

// Register page
exports.showRegisterForm = (req, res) => {
    res.render('auth/register');
};

// Login process
exports.login = async (req, res) => {
    try {
        console.log('=== Start Login Request ===');
        console.log('Request details:', {
            method: req.method,
            url: req.url,
            headers: {
                ...req.headers,
                cookie: '[REDACTED]'
            },
            body: req.body,
            rawBody: req.rawBody,
            parsedContentType: req.headers['content-type'],
            isJSON: req.is('json'),
            isForm: req.is('urlencoded')
        });

        const { username, password } = req.body;
        console.log('Parsed credentials:', {
            username: username || '[MISSING]',
            password: password ? '[PROVIDED]' : '[MISSING]'
        });

        if (!username || !password) {
            console.error('Missing username or password');
            if (req.headers['content-type'] === 'application/json') {
                return res.status(400).json({
                    error: 'Username and password are required',
                    received: {
                        username: !!username,
                        password: !!password
                    }
                });
            }
            return res.render('auth/login', {
                errors: [{ msg: 'Username and password are required' }],
                username: username || ''
            });
        }

        console.log('Looking up user in database...');
        
        const user = await User.findByUsername(username);
        console.log('Found user:', user ? 'yes' : 'no');
        if (user) {
            console.log('User data:', { ...user, password: '[REDACTED]' });
        }

        if (!user) {
            console.log('User not found:', username);
            if (req.headers['content-type'] === 'application/json') {
                return res.status(401).json({ error: 'Invalid username or password' });
            }
            return res.render('auth/login', {
                errors: [{ msg: 'Invalid username or password' }],
                username
            });
        }

        console.log('Comparing passwords...');
        console.log('Stored hash:', user.password);
        console.log('Provided password:', password);
        
        const isValidPassword = await bcrypt.compare(password, user.password);
        console.log('Password validation:', isValidPassword ? 'success' : 'failed');
        if (!isValidPassword) {
            console.log('Password validation failed for user:', username);
            if (req.headers['content-type'] === 'application/json') {
                return res.status(401).json({ error: 'Invalid username or password' });
            }
            return res.render('auth/login', {
                errors: [{ msg: 'Invalid username or password' }],
                username
            });
        }

        // Create session and token
        const sessionUser = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
        };
        console.log('Creating session:', sessionUser);
        req.session.user = sessionUser;

        const tokenPayload = {
            id: user.id,
            username: user.username,
            role: user.role
        };
        console.log('Creating JWT token with payload:', tokenPayload);
        
        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '24h' });
        console.log('Token generated successfully');

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        console.log('Cookie set successfully');

        if (req.headers['content-type'] === 'application/json') {
            console.log('Sending JSON response for successful login');
            return res.json({
                message: 'Login successful',
                user: {
                    id: user.id,
                    username: user.username,
                    role: user.role
                }
            });
        }

        console.log('Redirecting to dashboard');
        return res.redirect('/dashboard');
        
    } catch (error) {
        console.error('Login error:', error);
        if (req.headers['content-type'] === 'application/json') {
            return res.status(500).json({ 
                error: 'An error occurred during login',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
        res.render('auth/login', {
            errors: [{ msg: 'An error occurred during login' }],
            username: req.body.username
        });
    }
};

// Register process
exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if username exists
        const existingUsername = await User.findByUsername(username);
        if (existingUsername) {
            return res.render('auth/register', {
                errors: [{ msg: 'Username already taken' }],
                username,
                email
            });
        }

        // Check if email exists
        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
            return res.render('auth/register', {
                errors: [{ msg: 'Email already registered' }],
                username
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const userId = await User.create({
            username,
            email,
            password: hashedPassword,
            role: 'user'
        });

        // Redirect to login with query parameter
        res.redirect('/auth/login?message=Registration successful! Please log in.');
    } catch (error) {
        console.error('Registration error:', error);
        res.render('auth/register', {
            errors: [{ msg: `Registration error: ${error.message}` }],
            username: req.body.username,
            email: req.body.email
        });
    }
};

// Logout process
exports.logout = (req, res) => {
    res.clearCookie('token');
    res.redirect('/auth/login');
};

// Get all users
exports.getAllUsers = async (req, res) => {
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
};

// Get user by ID
exports.getUserById = async (req, res) => {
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
};

// Create new user
exports.createUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if username exists
        const existingUsername = await User.findByUsername(username);
        if (existingUsername) {
            return res.render('users/form', {
                errors: [{ msg: 'Username already taken' }],
                user: req.body
            });
        }

        // Check if email exists
        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
            return res.render('users/form', {
                errors: [{ msg: 'Email already registered' }],
                user: req.body
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const userId = await User.create({
            ...req.body,
            password: hashedPassword
        });

        req.flash('success', 'User created successfully');
        res.redirect('/users');
    } catch (error) {
        console.error('Error creating user:', error);
        res.render('users/form', {
            errors: [{ msg: 'An error occurred while creating the user' }],
            user: req.body
        });
    }
};

// Update user
exports.updateUser = async (req, res) => {
    try {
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

        // Hash password if provided
        if (req.body.password) {
            req.body.password = await bcrypt.hash(req.body.password, 10);
        }

        await User.update(userId, req.body);
        req.flash('success', 'User updated successfully');
        res.redirect('/users');
    } catch (error) {
        console.error('Error updating user:', error);
        res.render('users/form', {
            errors: [{ msg: 'An error occurred while updating the user' }],
            user: { ...req.body, id: req.params.id }
        });
    }
};

// Delete user
exports.deleteUser = async (req, res) => {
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
        req.flash('success', 'User deleted successfully');
        res.redirect('/users');
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).render('error', {
            message: 'Error deleting user',
            error: error
        });
    }
};
