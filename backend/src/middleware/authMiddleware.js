import { verifyToken } from '../utils/auth.js'
import { createHttpError } from '../utils/httpError.js'
import { findUserById } from '../repositories/userRepository.js'

const getUserRepository = (request) => {
  return request.app?.locals?.dependencies?.userRepository || { findUserById }
}

export const authenticate = async (request, response, next) => {
  const authHeader = request.headers.authorization || ''

  if (!authHeader.startsWith('Bearer ')) {
    next(createHttpError(401, 'Missing bearer token'))
    return
  }

  const token = authHeader.slice(7).trim()

  if (!token) {
    next(createHttpError(401, 'Missing bearer token'))
    return
  }

  try {
    const decoded = verifyToken(token)

    if (!decoded?.sub) {
      next(createHttpError(401, 'Invalid token'))
      return
    }

    const userRepository = getUserRepository(request)
    const user = await userRepository.findUserById(decoded.sub)

    if (!user || !user.is_active) {
      next(createHttpError(401, 'Invalid token'))
      return
    }

    request.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    }

    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      next(createHttpError(401, 'Token expired'))
      return
    }

    next(createHttpError(401, 'Invalid token'))
  }
}