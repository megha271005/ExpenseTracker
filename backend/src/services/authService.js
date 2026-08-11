import { createHttpError } from '../utils/httpError.js'
import { comparePassword, hashPassword, signToken } from '../utils/auth.js'
import { createUser, findUserByEmail, findUserById } from '../repositories/userRepository.js'

const toSafeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
})

const buildAuthResponse = (user, token) => ({
  token,
  user: toSafeUser(user),
})

export const registerUser = async ({ name, email, password }, dependencies = {}) => {
  const userRepository = dependencies.userRepository || {
    createUser,
    findUserByEmail,
    findUserById,
  }

  const existingUser = await userRepository.findUserByEmail(email)
  if (existingUser) {
    throw createHttpError(409, 'Email already exists')
  }

  const passwordHash = await hashPassword(password)
  const createdUser = await userRepository.createUser({
    name,
    email,
    passwordHash,
    role: 'USER',
  })

  const token = signToken({
    sub: createdUser.id,
    role: createdUser.role,
  })

  return buildAuthResponse(createdUser, token)
}

export const loginUser = async ({ email, password }, dependencies = {}) => {
  const userRepository = dependencies.userRepository || {
    createUser,
    findUserByEmail,
    findUserById,
  }

  const user = await userRepository.findUserByEmail(email)

  if (!user) {
    throw createHttpError(401, 'Invalid email or password')
  }

  const passwordMatches = await comparePassword(password, user.password_hash)
  if (!passwordMatches) {
    throw createHttpError(401, 'Invalid email or password')
  }

  const token = signToken({
    sub: user.id,
    role: user.role,
  })

  return buildAuthResponse(user, token)
}

export const getCurrentUser = async (userId, dependencies = {}) => {
  const userRepository = dependencies.userRepository || {
    createUser,
    findUserByEmail,
    findUserById,
  }

  const user = await userRepository.findUserById(userId)

  if (!user) {
    throw createHttpError(404, 'User not found')
  }

  return toSafeUser(user)
}