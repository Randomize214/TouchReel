const pool = require('../config/db')

const create = async (userId, videoId, content) => {
  const [result] = await pool.query(
    'INSERT INTO comments (user_id, video_id, content) VALUES (?, ?, ?)',
    [userId, videoId, content]
  )
  const [rows] = await pool.query(
    `SELECT c.*, u.username, u.avatar_url FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?`,
    [result.insertId]
  )
  return rows[0]
}

const getByVideo = async (videoId, { limit, offset }) => {
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM comments WHERE video_id = ?', [videoId])
  const [rows] = await pool.query(
    `SELECT c.id, c.content, c.created_at, c.user_id, u.username, u.avatar_url
     FROM comments c JOIN users u ON u.id = c.user_id
     WHERE c.video_id = ? ORDER BY c.created_at DESC LIMIT ? OFFSET ?`,
    [videoId, limit, offset]
  )
  return { rows, total }
}

const findById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM comments WHERE id = ? LIMIT 1', [id])
  return rows[0] || null
}

const remove = async (id) => {
  await pool.query('DELETE FROM comments WHERE id = ?', [id])
}

module.exports = { create, getByVideo, findById, remove }
