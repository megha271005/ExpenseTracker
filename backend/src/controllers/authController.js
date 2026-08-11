import { registerUser, loginUser, getCurrentUser } from '../services/authService.js'

const buildResponse = (response, statusCode, message, data) => {
  response.status(statusCode).json({
    success: true,
    message,
    data,
  })
}

export const register = async (request, response, next) => {
  try {
    const result = await registerUser(request.body, request.app.locals.dependencies)
    buildResponse(response, 201, 'Registration successful', result)
  } catch (error) {
    next(error)
  }
}

export const login = async (request, response, next) => {
  try {
    const result = await loginUser(request.body, request.app.locals.dependencies)
    buildResponse(response, 200, 'Login successful', result)
  } catch (error) {
    next(error)
  }
}

export const me = async (request, response, next) => {
  try {
    const result = await getCurrentUser(request.user.id, request.app.locals.dependencies)
    buildResponse(response, 200, 'Authenticated user', result)
  } catch (error) {
    next(error)
  }
}