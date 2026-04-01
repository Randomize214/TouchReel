const pool = require('../config/db')

const add = async (userId, videoId) => {
  try {
    await pool.query('INSERT INTO favorites (user_id, video_id) VALUES (?, ?)', [userId, videoId])
    return true
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return false
    throw err
  }
}

const remove = async (userId, videoId) => {
  const [result] = await pool.query('DELETE FROM favorites WHERE user_id = ? AND video_id = ?', [userId, videoId])
  return result.affectedRows > 0
}

const check = async (userId, videoId) => {
  const [rows] = await pool.query('SELECT id FROM favorites WHERE user_id = ? AND video_id = ? LIMIT 1', [userId, videoId])
  return rows.length > 0
}

const getByUser = async (userId, { limit, offset }) => {
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM favorites WHERE user_id = ?', [userId])
  const [rows] = await pool.query(
    `SELECT v.id, v.title, v.thumbnail_url, v.video_url, v.view_count, v.like_count, v.duration, v.created_at,
            v.user_id, u.username, u.avatar_url, f.created_at AS favorited_at
     FROM favorites f
     JOIN videos v ON v.id = f.video_id
     JOIN users  u ON u.id = v.user_id
     WHERE f.user_id = ? AND v.status = 'approved'
     ORDER BY f.created_at DESC LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  )
  return { rows, total }
}

module.exports = { add, remove, check, getByUser }
