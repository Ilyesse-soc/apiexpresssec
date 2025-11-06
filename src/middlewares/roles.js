import createError from 'http-errors';

export const requireRole = (requiredRoles) => {
  return (req, res, next) => {
    const userRole = req.user?.role;
    
    if (!userRole) {
      return next(createError(401, 'Authentication required'));
    }

    const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
    
    if (!roles.includes(userRole)) {
      return next(createError(403, 'Insufficient permissions'));
    }

    next();
  };
};