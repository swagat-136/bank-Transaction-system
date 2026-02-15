// middleware/auth.js - Authentication Middleware
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const protect = (req, res, next) => {
    try {
        // Get token from cookie or Authorization header
        let token = req.cookies.token;

        if (!token && req.headers.authorization?.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized, no token provided'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this');

        // Get user from database
        const user = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({
            success: false,
            message: 'Not authorized, token failed'
        });
    }
};

module.exports = { protect };
