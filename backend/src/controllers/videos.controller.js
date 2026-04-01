const path    = require('path')
const fs      = require('fs')
const Video   = require('../models/Video.model')
const Like    = require('../models/Like.model')
const Fav     = require('../models/Favorite.model')
const { success, error, paginated } = require('../utils/response')
const { parsePagination } = require('../utils/paginate')

async function getFeed(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const sort = req.query.sort || 'latest'
    const { rows, total } = await Video.getFeed({ limit, offset, sort })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function searchVideos(req, res) {
  try {
    const q = (req.query.q || '').trim()
    if (!q) return paginated(res, { rows: [], total: 0, page: 1, limit: 12 })
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await Video.search(q, { limit, offset })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function getVideo(req, res) {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) return error(res, 'Video not found', 404)
    if (video.status !== 'approved' && (!req.user || (req.user.id !== video.user_id && req.user.role !== 'admin'))) {
      return error(res, 'Video not available', 404)
    }
    await Video.incrementView(video.id)
    video.view_count++

    // Include like/favorite status if authenticated
    let isLiked = false, isFavorited = false
    if (req.user) {
      isLiked     = await Like.check(req.user.id, video.id)
      isFavorited = await Fav.check(req.user.id, video.id)
    }

    return success(res, { ...video, isLiked, isFavorited })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function uploadVideo(req, res) {
  try {
    const { title, description, tags, duration } = req.body
    if (!title) return error(res, 'Title is required')
    if (!req.files || !req.files.video) return error(res, 'Video file is required')

    const videoFile     = req.files.video[0]
    const thumbnailFile = req.files.thumbnail ? req.files.thumbnail[0] : null

    const video_url     = `/uploads/videos/${videoFile.filename}`
    const thumbnail_url = thumbnailFile ? `/uploads/thumbnails/${thumbnailFile.filename}` : null

    const id = await Video.create({
      user_id:      req.user.id,
      title,
      description,
      tags,
      video_url,
      thumbnail_url,
      duration: parseInt(duration) || 0,
    })

    return success(res, { id, message: 'Video uploaded, awaiting review' }, 201)
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function updateVideo(req, res) {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) return error(res, 'Video not found', 404)
    if (video.user_id !== req.user.id && req.user.role !== 'admin') {
      return error(res, 'Forbidden', 403)
    }
    const affected = await Video.update(req.params.id, req.user.id, req.body)
    return success(res, { message: 'Video updated' })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function deleteVideo(req, res) {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) return error(res, 'Video not found', 404)
    if (video.user_id !== req.user.id && req.user.role !== 'admin') {
      return error(res, 'Forbidden', 403)
    }
    // Clean up files
    const base = path.join(__dirname, '../../')
    const cleanFile = (url) => {
      if (!url) return
      const fp = path.join(base, url)
      if (fs.existsSync(fp)) fs.unlinkSync(fp)
    }
    cleanFile(video.video_url)
    cleanFile(video.thumbnail_url)

    await Video.remove(req.params.id)
    return success(res, { message: 'Video deleted' })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function getMyVideos(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await Video.getMyVideos(req.user.id, { limit, offset })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function getUserVideos(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await Video.getByUser(req.params.userId, { limit, offset })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

module.exports = { getFeed, searchVideos, getVideo, uploadVideo, updateVideo, deleteVideo, getMyVideos, getUserVideos }
