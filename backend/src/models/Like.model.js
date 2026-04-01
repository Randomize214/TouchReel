const pool = require('../config/db')

const add = async (userId, videoId) => {
  try {
    await pool.query('INSERT INTO likes (user_id, video_id) VALUES (?, ?)', [userId, videoId])
    return true
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return false // already liked
    throw err
  }
}

const remove = async (userId, videoId) => {
  const [result] = await pool.query('DELETE FROM likes WHERE user_id = ? AND video_id = ?', [userId, videoId])
  return result.affectedRows > 0
}

const check = async (userId, videoId) => {
  const [rows] = await pool.query('SELECT id FROM likes WHERE user_id = ? AND video_id = ? LIMIT 1', [userId, videoId])
  return rows.length > 0
}

module.exports = { add, remove, check }
