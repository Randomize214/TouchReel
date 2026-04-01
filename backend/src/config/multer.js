const multer  = require('multer')
const path    = require('path')
const { v4: uuidv4 } = require('uuid')
const fs      = require('fs')

function makeStorage(subdir) {
  const dest = path.join(__dirname, '../../uploads', subdir)
  fs.mkdirSync(dest, { recursive: true })
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dest),
    filename:    (_req, file, cb) => {
      const ext = path.extname(file.originalname)
      cb(null, `${uuidv4()}${ext}`)
    },
  })
}

const videoFilter = (_req, file, cb) => {
  if (file.fieldname === 'video' && !file.mimetype.startsWith('video/')) {
    return cb(new Error('Only video files are allowed for the video field'))
  }
  if (file.fieldname === 'thumbnail' && !file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image files are allowed for the thumbnail field'))
  }
  cb(null, true)
}

const avatarFilter = (_req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image files are allowed'))
  }
  cb(null, true)
}

// Upload video + thumbnail together
const videoUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const subdir = file.fieldname === 'video' ? 'videos' : 'thumbnails'
      const dest = path.join(__dirname, '../../uploads', subdir)
      fs.mkdirSync(dest, { recursive: true })
      cb(null, dest)
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname)
      cb(null, `${uuidv4()}${ext}`)
    },
  }),
  fileFilter: videoFilter,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB
})

const avatarUpload = multer({
  storage: makeStorage('avatars'),
  fileFilter: avatarFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
})

module.exports = { videoUpload, avatarUpload }
