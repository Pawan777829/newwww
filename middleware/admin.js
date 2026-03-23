/**
 * Admin or HOD Role Check Middleware
 * Must be used AFTER auth.js middleware
 */

module.exports = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'hod' || req.user.role === 'teacher')) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied. Privileged access required.'
  });
};
