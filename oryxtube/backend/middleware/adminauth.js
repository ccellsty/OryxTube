const User = require('../models/User');

const requireAdmin = (requiredPermissions = []) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: 'Please log in to access this resource'
        });
      }

      const user = await User.findById(req.user.id);
      
      if (!user) {
        return res.status(401).json({
          error: 'User not found'
        });
      }

      if (!user.isActive()) {
        return res.status(403).json({
          error: 'Your account has been suspended'
        });
      }

      if (!['admin', 'moderator'].includes(user.role)) {
        return res.status(403).json({
          error: 'Insufficient permissions to access admin features'
        });
      }

      if (requiredPermissions.length > 0) {
        const hasRequiredPermissions = requiredPermissions.every(permission => 
          user.hasPermission(permission)
        );

        if (!hasRequiredPermissions) {
          return res.status(403).json({
            error: 'Insufficient permissions for this action'
          });
        }
      }

      req.adminUser = user;
      next();
    } catch (error) {
      res.status(401).json({
        error: 'Admin authentication failed'
      });
    }
  };
};

module.exports = { requireAdmin };