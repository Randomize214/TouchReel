const router = require('express').Router()
const ctrl   = require('../controllers/admin.controller')
const { verifyToken } = require('../middleware/auth')
const { adminOnly }  = require('../middleware/adminOnly')

router.use(verifyToken, adminOnly)

router.get('/stats',              ctrl.getStats)

router.get('/users',              ctrl.listUsers)
router.put('/users/:id/status',   ctrl.setUserStatus)
router.delete('/users/:id',       ctrl.deleteUser)

router.get('/videos',             ctrl.listVideos)
router.put('/videos/:id/status',  ctrl.setVideoStatus)
router.delete('/videos/:id',      ctrl.deleteVideo)

module.exports = router
