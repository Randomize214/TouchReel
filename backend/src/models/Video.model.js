const pool = require('../config/db')

const create = async ({ user_id, title, description, tags, video_url, thumbnail_url, duration }) => {
  const [result] = await pool.query(
    'INSERT INTO videos (user_id, title, description, tags, video_url, thumbnail_url, duration) VALUES (?,?,?,?,?,?,?)',
    [user_id, title, description || null, tags || null, video_url, thumbnail_url || null, duration || 0]
  )
  return result.insertId
}

const findById = async (id) => {
  const [rows] = await pool.query(
    `SELECT v.*, u.username, u.avatar_url FROM videos v
     JOIN users u ON u.id = v.user_id
     WHERE v.id = ? LIMIT 1`,
    [id]
  )
  return rows[0] || null
}

const incrementView = async (id) => {
  await pool.query('UPDATE videos SET view_count = view_count + 1 WHERE id = ?', [id])
}

const getFeed = async ({ limit, offset, sort = 'latest' }) => {
  const orderMap = { latest: 'v.created_at DESC', popular: 'v.view_count DESC', liked: 'v.like_count DESC' }
  const order = orderMap[sort] || orderMap.latest
  const [[{ total }]] = await pool.query("SELECT COUNT(*) AS total FROM videos WHERE status = 'approved'")
  const [rows] = await pool.query(
    `SELECT v.id, v.title, v.thumbnail_url, v.video_url, v.view_count, v.like_count, v.duration, v.created_at,
            v.user_id, u.username, u.avatar_url
     FROM videos v JOIN users u ON u.id = v.user_id
     WHERE v.status = 'approved'
     ORDER BY ${order} LIMIT ? OFFSET ?`,
    [limit, offset]
  )
  return { rows, total }
}

const search = async (q, { limit, offset }) => {
  const [[{ total }]] = await pool.query(
    "SELECT COUNT(*) AS total FROM videos WHERE status='approved' AND MATCH(title,description,tags) AGAINST(? IN BOOLEAN MODE)",
    [q]
  )
  const [rows] = await pool.query(
    `SELECT v.id, v.title, v.thumbnail_url, v.video_url, v.view_count, v.like_count, v.duration, v.created_at,
            v.user_id, u.username, u.avatar_url
     FROM videos v JOIN users u ON u.id = v.user_id
     WHERE v.status='approved' AND MATCH(v.title,v.description,v.tags) AGAINST(? IN BOOLEAN MODE)
     ORDER BY MATCH(v.title,v.description,v.tags) AGAINST(? IN BOOLEAN MODE) DESC
     LIMIT ? OFFSET ?`,
    [q, q, limit, offset]
  )
  return { rows, total }
}

const getMyVideos = async (userId, { limit, offset }) => {
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM videos WHERE user_id = ?', [userId])
  const [rows] = await pool.query(
    `SELECT v.id, v.title, v.thumbnail_url, v.video_url, v.view_count, v.like_count, v.duration, v.status, v.created_at,
            v.user_id, u.username, u.avatar_url
     FROM videos v JOIN users u ON u.id = v.user_id
     WHERE v.user_id = ? ORDER BY v.created_at DESC LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  )
  return { rows, total }
}

const getByUser = async (userId, { limit, offset }) => {
  const [[{ total }]] = await pool.query(
    "SELECT COUNT(*) AS total FROM videos WHERE user_id = ? AND status = 'approved'",
    [userId]
  )
  const [rows] = await pool.query(
    `SELECT v.id, v.title, v.thumbnail_url, v.video_url, v.view_count, v.like_count, v.duration, v.created_at,
            v.user_id, u.username, u.avatar_url
     FROM videos v JOIN users u ON u.id = v.user_id
     WHERE v.user_id = ? AND v.status = 'approved'
     ORDER BY v.created_at DESC LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  )
  return { rows, total }
}

const update = async (id, userId, fields) => {
  const allowed = ['title', 'description', 'tags']
  const updates = []
  const values  = []
  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`)
      values.push(fields[key])
    }
  }
  if (updates.length === 0) return
  values.push(id, userId)
  const [result] = await pool.query(
    `UPDATE videos SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
    values
  )
  return result.affectedRows
}

const remove = async (id) => {
  await pool.query('DELETE FROM videos WHERE id = ?', [id])
}

// Admin
const listAll = async ({ limit, offset, status }) => {
  let where = 'WHERE 1=1'
  const params = []
  if (status) { where += ' AND v.status = ?'; params.push(status) }
  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM videos v ${where}`, params)
  const [rows] = await pool.query(
    `SELECT v.id, v.title, v.thumbnail_url, v.view_count, v.like_count, v.status, v.created_at,
            v.user_id, u.username
     FROM videos v JOIN users u ON u.id = v.user_id
     ${where} ORDER BY v.created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  )
  return { rows, total }
}

const setStatus = async (id, status) => {
  await pool.query('UPDATE videos SET status = ? WHERE id = ?', [status, id])
}

module.exports = { create, findById, incrementView, getFeed, search, getMyVideos, getByUser, update, remove, listAll, setStatus }
