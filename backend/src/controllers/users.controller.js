const path   = require('path')
const fs     = require('fs')
const User   = require('../models/User.model')
const Follow = require('../models/Follow.model')
const { success, error, paginated } = require('../utils/response')
const { parsePagination } = require('../utils/paginate')

async function getProfile(req, res) {
  try {
    const profile = await User.getPublicProfile(req.params.id)
    if (!profile) return error(res, 'User not found', 404)

    let isFollowing = false
    if (req.user && req.user.id !== profile.id) {
      isFollowing = await Follow.check(req.user.id, profile.id)
    }
    return success(res, { ...profile, isFollowing })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function updateMe(req, res) {
  try {
    const { username, bio } = req.body
    if (username) {
      const existing = await User.findByUsername(username)
      if (existing && existing.id !== req.user.id) return error(res, 'Username already taken', 409)
    }
    await User.update(req.user.id, { username, bio })
    const updated = await User.findById(req.user.id)
    return success(res, updated)
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function uploadAvatar(req, res) {
  try {
    if (!req.file) return error(res, 'No file uploaded')
    const avatar_url = `/uploads/avatars/${req.file.filename}`

    // Remove old avatar if exists
    const user = await User.findById(req.user.id)
    if (user && user.avatar_url) {
      const old = path.join(__dirname, '../../', user.avatar_url)
      if (fs.existsSync(old)) fs.unlinkSync(old)
    }

    await User.update(req.user.id, { avatar_url })
    return success(res, { avatar_url })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function followUser(req, res) {
  try {
    const targetId = parseInt(req.params.id)
    if (targetId === req.user.id) return error(res, 'Cannot follow yourself')
    await Follow.follow(req.user.id, targetId)
    return success(res, { message: 'Followed' })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function unfollowUser(req, res) {
  try {
    const targetId = parseInt(req.params.id)
    await Follow.unfollow(req.user.id, targetId)
    return success(res, { message: 'Unfollowed' })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function getFollowers(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await Follow.getFollowers(req.params.id, { limit, offset })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function getFollowing(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await Follow.getFollowing(req.params.id, { limit, offset })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

module.exports = { getProfile, updateMe, uploadAvatar, followUser, unfollowUser, getFollowers, getFollowing }
