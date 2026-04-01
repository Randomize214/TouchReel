/**
 * Parse pagination params from query string.
 * Returns { page, limit, offset }
 */
function parsePagination(query, defaults = { page: 1, limit: 12 }) {
  const page  = Math.max(1, parseInt(query.page)  || defaults.page)
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || defaults.limit))
  const offset = (page - 1) * limit
  return { page, limit, offset }
}

module.exports = { parsePagination }
