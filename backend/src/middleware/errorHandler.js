export const errorHandler = (error, request, response, next) => {
  if (response.headersSent) {
    next(error)
    return
  }

  const statusCode = error.statusCode || 500
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'Server error'
      : error.message || 'Server error'

  const payload = {
    success: false,
    message,
  }

  if (error.details) {
    payload.data = error.details
  }

  response.status(statusCode).json(payload)
}