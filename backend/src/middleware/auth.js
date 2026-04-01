const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../config/jwt')
const { error } = require('../utils/response')

function verifyToken(req, res, next) {
  const header = req.headers['authorization']
  if (!header || !header.startsWith('Bearer ')) {
    return error(res, 'No token provided', 401)
  }
  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload // { id, username, role }
    next()
  } catch (err) {
    return error(res, 'Invalid or expired token', 401)
  }
}

module.exports = { verifyToken }
