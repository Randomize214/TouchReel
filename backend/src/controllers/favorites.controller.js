const Fav   = require('../models/Favorite.model')
const Video = require('../models/Video.model')
const { success, error, paginated } = require('../utils/response')
const { parsePagination } = require('../utils/paginate')

async function favoriteVideo(req, res) {
  try {
    const video = await Video.findById(req.params.id)
    if (!video || video.status !== 'approved') return error(res, 'Video not found', 404)
    await Fav.add(req.user.id, video.id)
    return success(res, { favorited: true })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function unfavoriteVideo(req, res) {
  try {
    await Fav.remove(req.user.id, req.params.id)
    return success(res, { favorited: false })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function checkFavorite(req, res) {
  try {
    const favorited = await Fav.check(req.user.id, req.params.id)
    return success(res, { favorited })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function getMyFavorites(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await Fav.getByUser(req.user.id, { limit, offset })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

module.exports = { favoriteVideo, unfavoriteVideo, checkFavorite, getMyFavorites }
