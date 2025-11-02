const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');
require('dotenv').config();

const routes = require('./routes/index');
const authRoutes = require('./routes/auth');
const { loadUser, isAuthenticated } = require('./middleware/auth');
const DashboardController = require('./controllers/DashboardController');

const app = express();

// Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            ...helmet.contentSecurityPolicy.getDefaultDirectives(),
            "script-src": ["'self'", "'unsafe-inline'", "cdn.tailwindcss.com"],
            "img-src": ["'self'", "data:", "https:"],
        },
    },
}));
app.use(cors());
// Debug middleware for request parsing
app.use((req, res, next) => {
    console.log('Incoming request:', {
        method: req.method,
        url: req.url,
        contentType: req.headers['content-type']
    });
    next();
});

app.use(express.json({
    verify: (req, res, buf, encoding) => {
        console.log('JSON parser processing body:', buf.toString());
    }
}));

app.use(express.urlencoded({ 
    extended: true,
    verify: (req, res, buf, encoding) => {
        console.log('URL-encoded parser processing body:', buf.toString());
    }
}));
app.use(cookieParser());

const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    port: 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

app.use(session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

app.use(flash());
app.use(loadUser); // Load user data if authenticated

// Make flash messages available to all views
app.use((req, res, next) => {
    next();
});

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// Root route redirects to login or dashboard based on auth status
app.get('/', (req, res) => {
    const token = req.cookies.token;
    if (token) {
        res.redirect('/dashboard');
    } else {
        res.redirect('/login');
    }
});

// Auth routes (no authentication required)
app.use('/auth', authRoutes);

// Redirect root to auth routes
app.get('/login', (req, res) => res.redirect('/auth/login'));
app.get('/register', (req, res) => res.redirect('/auth/register'));

// All routes below this line require authentication
app.use(['/dashboard', '/accounts', '/contacts', '/leads', '/opportunities', '/api'], isAuthenticated);

// API routes
app.use('/api', routes);

// Dashboard route
app.get('/dashboard', DashboardController.getDashboard);

app.get('/accounts', async (req, res) => {
    try {
        const response = await fetch(`${req.protocol}://${req.get('host')}/api/accounts`);
        const accounts = await response.json();
        res.render('accounts', { accounts });
    } catch (error) {
        res.status(500).render('error', { error });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
