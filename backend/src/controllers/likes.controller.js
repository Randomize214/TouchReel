const Like  = require('../models/Like.model')
const Video = require('../models/Video.model')
const { success, error } = require('../utils/response')

async function likeVideo(req, res) {
  try {
    const video = await Video.findById(req.params.id)
    if (!video || video.status !== 'approved') return error(res, 'Video not found', 404)
    await Like.add(req.user.id, video.id)
    return success(res, { liked: true })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function unlikeVideo(req, res) {
  try {
    await Like.remove(req.user.id, req.params.id)
    return success(res, { liked: false })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function checkLike(req, res) {
  try {
    const liked = await Like.check(req.user.id, req.params.id)
    return success(res, { liked })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

module.exports = { likeVideo, unlikeVideo, checkLike }
