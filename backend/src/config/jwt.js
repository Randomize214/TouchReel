module.exports = {
  JWT_SECRET:          process.env.JWT_SECRET || 'dev_secret',
  ACCESS_EXPIRY:       process.env.JWT_ACCESS_EXPIRY  || '15m',
  REFRESH_EXPIRY:      process.env.JWT_REFRESH_EXPIRY || '7d',
  REFRESH_EXPIRY_DAYS: 7,
}
