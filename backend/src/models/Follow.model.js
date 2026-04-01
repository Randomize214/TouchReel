const pool = require('../config/db')

const follow = async (followerId, followingId) => {
  try {
    await pool.query('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)', [followerId, followingId])
    return true
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return false
    throw err
  }
}

const unfollow = async (followerId, followingId) => {
  const [result] = await pool.query('DELETE FROM follows WHERE follower_id = ? AND following_id = ?', [followerId, followingId])
  return result.affectedRows > 0
}

const check = async (followerId, followingId) => {
  const [rows] = await pool.query('SELECT id FROM follows WHERE follower_id = ? AND following_id = ? LIMIT 1', [followerId, followingId])
  return rows.length > 0
}

const getFollowers = async (userId, { limit, offset }) => {
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM follows WHERE following_id = ?', [userId])
  const [rows] = await pool.query(
    `SELECT u.id, u.username, u.avatar_url FROM follows f JOIN users u ON u.id = f.follower_id
     WHERE f.following_id = ? LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  )
  return { rows, total }
}

const getFollowing = async (userId, { limit, offset }) => {
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM follows WHERE follower_id = ?', [userId])
  const [rows] = await pool.query(
    `SELECT u.id, u.username, u.avatar_url FROM follows f JOIN users u ON u.id = f.following_id
     WHERE f.follower_id = ? LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  )
  return { rows, total }
}

module.exports = { follow, unfollow, check, getFollowers, getFollowing }
