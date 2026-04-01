const bcrypt  = require('bcryptjs')
const jwt     = require('jsonwebtoken')
const crypto  = require('crypto')
const pool    = require('../config/db')
const User    = require('../models/User.model')
const { JWT_SECRET, ACCESS_EXPIRY, REFRESH_EXPIRY, REFRESH_EXPIRY_DAYS } = require('../config/jwt')
const { success, error } = require('../utils/response')

function signAccess(user) {
  return jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: ACCESS_EXPIRY })
}

function signRefresh(user) {
  return jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: REFRESH_EXPIRY })
}

async function register(req, res) {
  try {
    const { username, email, password } = req.body
    if (!username || !email || !password) return error(res, 'All fields required')

    if (await User.findByEmail(email))    return error(res, 'Email already in use', 409)
    if (await User.findByUsername(username)) return error(res, 'Username already taken', 409)

    const hash = await bcrypt.hash(password, 10)
    const id   = await User.create({ username, email, password_hash: hash })
    const user = { id, username, role: 'user' }

    const accessToken  = signAccess(user)
    const refreshToken = signRefresh(user)
    const tokenHash    = crypto.createHash('sha256').update(refreshToken).digest('hex')
    const expires      = new Date(Date.now() + REFRESH_EXPIRY_DAYS * 86400 * 1000)

    await pool.query('INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?,?,?)', [id, tokenHash, expires])

    return success(res, { accessToken, refreshToken, user: { id, username, email, role: 'user' } }, 201)
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body
    if (!email || !password) return error(res, 'Email and password required')

    const dbUser = await User.findByEmail(email)
    if (!dbUser) return error(res, '请检查用户名是否正确！', 401)
    if (dbUser.status === 'disabled') return error(res, 'Account has been disabled', 403)

    const match = await bcrypt.compare(password, dbUser.password_hash)
    if (!match) return error(res, '密码错误！', 401)

    const user = { id: dbUser.id, username: dbUser.username, role: dbUser.role }
    const accessToken  = signAccess(user)
    const refreshToken = signRefresh(user)
    const tokenHash    = crypto.createHash('sha256').update(refreshToken).digest('hex')
    const expires      = new Date(Date.now() + REFRESH_EXPIRY_DAYS * 86400 * 1000)

    await pool.query('INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?,?,?)', [dbUser.id, tokenHash, expires])

    return success(res, {
      accessToken,
      refreshToken,
      user: { id: dbUser.id, username: dbUser.username, email: dbUser.email, avatar_url: dbUser.avatar_url, role: dbUser.role },
    })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function refresh(req, res) {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) return error(res, 'Refresh token required', 401)

    let payload
    try {
      payload = jwt.verify(refreshToken, JWT_SECRET)
    } catch {
      return error(res, 'Invalid refresh token', 401)
    }

    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex')
    const [rows] = await pool.query('SELECT * FROM refresh_tokens WHERE token_hash = ? AND expires_at > NOW() LIMIT 1', [tokenHash])
    if (rows.length === 0) return error(res, 'Refresh token revoked or expired', 401)

    const dbUser = await User.findById(payload.id)
    if (!dbUser) return error(res, 'User not found', 401)

    const newAccess = signAccess({ id: dbUser.id, username: dbUser.username, role: dbUser.role })
    return success(res, { accessToken: newAccess })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function logout(req, res) {
  try {
    const { refreshToken } = req.body
    if (refreshToken) {
      const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex')
      await pool.query('DELETE FROM refresh_tokens WHERE token_hash = ?', [tokenHash])
    }
    return success(res, { message: 'Logged out' })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function me(req, res) {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return error(res, 'User not found', 404)
    return success(res, user)
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

module.exports = { register, login, refresh, logout, me }
