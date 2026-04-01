const router = require('express').Router()
const ctrl   = require('../controllers/videos.controller')
const likeCtrl = require('../controllers/likes.controller')
const favCtrl  = require('../controllers/favorites.controller')
const cmtCtrl  = require('../controllers/comments.controller')
const { verifyToken } = require('../middleware/auth')
const { videoUpload } = require('../config/multer')

// Optional auth (to include like/fav status)
const optionalAuth = (req, res, next) => {
  const header = req.headers['authorization']
  if (header && header.startsWith('Bearer ')) {
    const jwt = require('jsonwebtoken')
    const { JWT_SECRET } = require('../config/jwt')
    try {
      req.user = jwt.verify(header.slice(7), JWT_SECRET)
    } catch {}
  }
  next()
}

router.get('/search', ctrl.searchVideos)
router.get('/my',     verifyToken, ctrl.getMyVideos)
router.get('/',       ctrl.getFeed)

router.post('/',
  verifyToken,
  videoUpload.fields([{ name: 'video', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]),
  ctrl.uploadVideo
)

router.get('/:id',    optionalAuth, ctrl.getVideo)
router.put('/:id',    verifyToken, ctrl.updateVideo)
router.delete('/:id', verifyToken, ctrl.deleteVideo)

// Likes
router.get('/:id/like',    verifyToken, likeCtrl.checkLike)
router.post('/:id/like',   verifyToken, likeCtrl.likeVideo)
router.delete('/:id/like', verifyToken, likeCtrl.unlikeVideo)

// Favorites
router.get('/:id/favorite',    verifyToken, favCtrl.checkFavorite)
router.post('/:id/favorite',   verifyToken, favCtrl.favoriteVideo)
router.delete('/:id/favorite', verifyToken, favCtrl.unfavoriteVideo)

// Comments
router.get('/:id/comments',  cmtCtrl.getComments)
router.post('/:id/comments', verifyToken, cmtCtrl.postComment)

module.exports = router
