const Comment = require('../models/Comment.model')
const Video   = require('../models/Video.model')
const { success, error, paginated } = require('../utils/response')
const { parsePagination } = require('../utils/paginate')

async function getComments(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query)
    const { rows, total } = await Comment.getByVideo(req.params.id, { limit, offset })
    return paginated(res, { rows, total, page, limit })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function postComment(req, res) {
  try {
    const { content } = req.body
    if (!content || !content.trim()) return error(res, 'Comment content required')
    const video = await Video.findById(req.params.id)
    if (!video || video.status !== 'approved') return error(res, 'Video not found', 404)
    const comment = await Comment.create(req.user.id, video.id, content.trim())
    return success(res, comment, 201)
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

async function deleteComment(req, res) {
  try {
    const comment = await Comment.findById(req.params.id)
    if (!comment) return error(res, 'Comment not found', 404)
    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return error(res, 'Forbidden', 403)
    }
    await Comment.remove(req.params.id)
    return success(res, { message: 'Comment deleted' })
  } catch (err) {
    console.error(err)
    return error(res, 'Server error', 500)
  }
}

module.exports = { getComments, postComment, deleteComment }
