const router = require('express').Router()
const ctrl   = require('../controllers/users.controller')
const vidCtrl = require('../controllers/videos.controller')
const { verifyToken } = require('../middleware/auth')
const { avatarUpload } = require('../config/multer')

const optionalAuth = (req, res, next) => {
  const header = req.headers['authorization']
  if (header && header.startsWith('Bearer ')) {
    const jwt = require('jsonwebtoken')
    const { JWT_SECRET } = require('../config/jwt')
    try { req.user = jwt.verify(header.slice(7), JWT_SECRET) } catch {}
  }
  next()
}

router.put('/me',              verifyToken, ctrl.updateMe)
router.post('/me/avatar',      verifyToken, avatarUpload.single('avatar'), ctrl.uploadAvatar)

router.get('/:id',             optionalAuth, ctrl.getProfile)
router.get('/:id/videos',      (req, res, next) => { req.params.userId = req.params.id; next() }, vidCtrl.getUserVideos)
router.get('/:id/followers',   ctrl.getFollowers)
router.get('/:id/following',   ctrl.getFollowing)
router.post('/:id/follow',     verifyToken, ctrl.followUser)
router.delete('/:id/follow',   verifyToken, ctrl.unfollowUser)

module.exports = router
