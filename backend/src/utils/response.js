const success = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ success: true, data })

const error = (res, message, statusCode = 400, details = null) => {
  const body = { success: false, message }
  if (details) body.details = details
  return res.status(statusCode).json(body)
}

const paginated = (res, { rows, total, page, limit }) =>
  res.json({
    success: true,
    data: {
      items:   rows,
      total,
      page:    parseInt(page),
      limit:   parseInt(limit),
      hasMore: (parseInt(page) - 1) * parseInt(limit) + rows.length < total,
    },
  })

module.exports = { success, error, paginated }
