function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.message || err)

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ success: false, message: 'File too large' })
  }

  const statusCode = err.statusCode || err.status || 500
  const message    = err.message || 'Internal server error'

  res.status(statusCode).json({ success: false, message })
}

module.exports = { errorHandler }
