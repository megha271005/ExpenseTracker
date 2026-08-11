import { validationResult } from 'express-validator'
import { createHttpError } from '../utils/httpError.js'

export const validateRequest = (request, response, next) => {
  const result = validationResult(request)

  if (!result.isEmpty()) {
    next(createHttpError(400, 'Validation failed', result.array()))
    return
  }

  next()
}