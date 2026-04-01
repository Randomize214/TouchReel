const pool  = require('../config/db')
const User  = require('../models/User.model')
const Video = require('../models/Video.model')
const { success, error, paginated } = require('../utils/response')
const { parsePagination } = require('../utils/paginate')

async function getStats(req, res) {
  try {
    const [[{ userCount }]]    = await pool.query('SELECT COUNT(*) AS userCount FROM users WHERE role = "user"')
    const [[{ videoCount }]]   = await pool.query('SELECT COUNT(*) AS videoCount FROM videos')
    const [[{ pendingCount }]] = await pool.query("SELECT COUNT(*) AS pendingCount FROM videos WHERE status = 'pending'")
    return success(res, { userCount, videoCount, pendingCount })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function listUsers(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await User.listAll({ limit, offset, search: req.query.search, status: req.query.status })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function setUserStatus(req, res) {
  try {
    const { status } = req.body
    if (!['active', 'disabled'].includes(status)) return error(res, 'Invalid status')
    await User.setStatus(req.params.id, status)
    return success(res, { message: `User ${status}` })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function deleteUser(req, res) {
  try {
    if (parseInt(req.params.id) === req.user.id) return error(res, 'Cannot delete yourself')
    await User.remove(req.params.id)
    return success(res, { message: 'User deleted' })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function listVideos(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await Video.listAll({ limit, offset, status: req.query.status })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function setVideoStatus(req, res) {
  try {
    const { status } = req.body
    if (!['pending', 'approved', 'rejected'].includes(status)) return error(res, 'Invalid status')
    await Video.setStatus(req.params.id, status)
    return success(res, { message: `Video ${status}` })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function deleteVideo(req, res) {
  try {
    await Video.remove(req.params.id)
    return success(res, { message: 'Video deleted' })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

module.exports = { getStats, listUsers, setUserStatus, deleteUser, listVideos, setVideoStatus, deleteVideo }
