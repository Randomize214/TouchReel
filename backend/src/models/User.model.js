const pool = require('../config/db')

const findByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email])
  return rows[0] || null
}

const findByUsername = async (username) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE username = ? LIMIT 1', [username])
  return rows[0] || null
}

const findById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, username, email, avatar_url, bio, role, status, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  )
  return rows[0] || null
}

const create = async ({ username, email, password_hash }) => {
  const [result] = await pool.query(
    'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
    [username, email, password_hash]
  )
  return result.insertId
}

const update = async (id, fields) => {
  const allowed = ['username', 'bio', 'avatar_url']
  const updates = []
  const values  = []
  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`)
      values.push(fields[key])
    }
  }
  if (updates.length === 0) return
  values.push(id)
  await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values)
}

const getPublicProfile = async (id) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.username, u.avatar_url, u.bio, u.created_at,
       (SELECT COUNT(*) FROM follows WHERE following_id = u.id) AS follower_count,
       (SELECT COUNT(*) FROM follows WHERE follower_id  = u.id) AS following_count,
       (SELECT COUNT(*) FROM videos  WHERE user_id = u.id AND status = 'approved') AS video_count
     FROM users u WHERE u.id = ? LIMIT 1`,
    [id]
  )
  return rows[0] || null
}

// Admin
const listAll = async ({ limit, offset, search, status }) => {
  let where = 'WHERE 1=1'
  const params = []
  if (search) { where += ' AND (username LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`) }
  if (status) { where += ' AND status = ?'; params.push(status) }
  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM users ${where}`, params)
  const [rows] = await pool.query(
    `SELECT id, username, email, role, status, created_at FROM users ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  )
  return { rows, total }
}

const setStatus = async (id, status) => {
  await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id])
}

const remove = async (id) => {
  await pool.query('DELETE FROM users WHERE id = ?', [id])
}

module.exports = { findByEmail, findByUsername, findById, create, update, getPublicProfile, listAll, setStatus, remove }
