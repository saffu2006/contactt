const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/response');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return sendError(res, 'Access denied. No token provided.', 401);
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return sendError(res, 'Invalid or expired token.', 401);
  }
};

const isAdmin = (req, res, next) => {
  if (req.user?.role !== 'ADMIN')
    return sendError(res, 'Access denied. Admins only.', 403);
  next();
};

module.exports = { authenticate, isAdmin };
