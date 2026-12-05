const jwt = require('jsonwebtoken');

// Verify JWT token from Cookie or Authorization header
const verifyToken = (req, res, next) => {
  let token = null;

  // 1. Check Cookie header (e.g., Cookie: token=eyJhbGci...)
  if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(';');
    for (const item of cookies) {
      const [key, value] = item.trim().split('=');
      if (key === 'token') {
        token = decodeURIComponent(value);
        break;
      }
    }
  }

  // 2. Fallback to Authorization: Bearer <token>
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Role-Based Access Control (RBAC)
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied: requires role [${allowedRoles.join(', ')}]`,
      });
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };