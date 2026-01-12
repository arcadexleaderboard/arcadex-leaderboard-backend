const ADMIN_KEY = process.env.ADMIN_KEY || 'change_this_in_production';

/**
 * Middleware to verify admin authentication
 */
function verifyAdminKey(req, res, next) {
  const providedKey = req.query.key || req.body.key || req.headers['x-admin-key'];
  
  if (!providedKey) {
    return res.status(401).json({
      success: false,
      error: 'Admin key required'
    });
  }
  
  if (providedKey !== ADMIN_KEY) {
    return res.status(403).json({
      success: false,
      error: 'Invalid admin key'
    });
  }
  
  next();
}

module.exports = {
  verifyAdminKey
};