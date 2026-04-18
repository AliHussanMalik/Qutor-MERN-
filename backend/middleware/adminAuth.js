const jwt = require('jsonwebtoken');

// Admin-only authentication middleware
const adminAuth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    console.log('Admin auth: No token provided');
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Admin auth: Token verified, role:', decoded.role);
    
    if (decoded.role !== 'admin') {
      console.log('Admin auth: User is not admin, role:', decoded.role);
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    req.user = decoded;
    console.log('Admin auth: Access granted to admin user:', decoded.id);
    next();
  } catch (error) {
    console.error('Admin auth: Token verification failed:', error.message);
    res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = adminAuth;
