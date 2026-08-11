import { createHttpError } from '../utils/httpError.js'

export const notFound = (request, response, next) => {
  next(createHttpError(404, `Route not found: ${request.method} ${request.originalUrl}`))
}