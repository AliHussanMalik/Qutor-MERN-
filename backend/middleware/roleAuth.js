const jwt = require('jsonwebtoken');

// Role-based authentication middleware factory
const roleAuth = (allowedRoles) => {
  return (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      console.log('Role auth: No token provided');
      return res.status(401).json({ message: 'No token provided' });
    }
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Role auth: Token verified, user role:', decoded.role, 'allowed roles:', allowedRoles);
      
      if (!allowedRoles.includes(decoded.role)) {
        console.log('Role auth: User role not authorized, role:', decoded.role);
        return res.status(403).json({ message: `Access denied. Required roles: ${allowedRoles.join(', ')}` });
      }
      
      req.user = decoded;
      console.log('Role auth: Access granted to user with role:', decoded.role);
      next();
    } catch (error) {
      console.error('Role auth: Token verification failed:', error.message);
      res.status(401).json({ message: 'Invalid token' });
    }
  };
};

module.exports = roleAuth;
