const router = require('express').Router()
const ctrl   = require('../controllers/comments.controller')
const { verifyToken } = require('../middleware/auth')

router.delete('/:id', verifyToken, ctrl.deleteComment)

module.exports = router
