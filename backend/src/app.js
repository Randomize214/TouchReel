require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const path    = require('path')
const routes  = require('./routes')
const { errorHandler } = require('./middleware/errorHandler')

const app = express()

app.use(cors({
  origin:      process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// API routes
app.use('/api', routes)

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }))

// 404
app.use((_req, res) => res.status(404).json({ success: false, message: 'Not found' }))

// Global error handler
app.use(errorHandler)

module.exports = app
