const router = require('express').Router()
const ctrl   = require('../controllers/favorites.controller')
const { verifyToken } = require('../middleware/auth')

router.get('/', verifyToken, ctrl.getMyFavorites)

module.exports = router
