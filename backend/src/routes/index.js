const router = require('express').Router()

router.use('/auth',     require('./auth.routes'))
router.use('/videos',   require('./videos.routes'))
router.use('/users',    require('./users.routes'))
router.use('/comments', require('./comments.routes'))
router.use('/favorites',require('./favorites.routes'))
router.use('/admin',    require('./admin.routes'))

module.exports = router
