const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect middleware – requires a valid JWT.
 */
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Not authenticated. Please log in.' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ error: 'User not found.' });
        }

        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token.' });
    }
};

/**
 * Optional authentication middleware – attaches user if token is present,
 * but doesn't block unauthenticated requests.
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');
            req.user = user;
        }
    } catch (_) {
        // Silently ignore invalid token for optional auth
    }
    next();
};

/**
 * Admin-only middleware – requires a valid JWT AND admin role.
 */
const adminOnly = async (req, res, next) => {
    await protect(req, res, () => {
        if (req.user && req.user.role === 'admin') {
            return next();
        }
        return res.status(403).json({ error: 'Admin access required.' });
    });
};

module.exports = { protect, optionalAuth, adminOnly };
