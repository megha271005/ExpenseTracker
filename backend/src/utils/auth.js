import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { environment } from '../config/environment.js'
import { createHttpError } from './httpError.js'

const normalizeExpiresIn = () => environment.jwt.expiresIn || '1d'
const getJwtSecret = () => process.env.JWT_SECRET || environment.jwt.secret || ''

export const hashPassword = async (password) => bcrypt.hash(password, 10)

export const comparePassword = async (password, passwordHash) =>
  bcrypt.compare(password, passwordHash)

export const signToken = (payload) => {
  const secret = getJwtSecret()

  if (!secret) {
    throw createHttpError(500, 'JWT secret is not configured')
  }

  return jwt.sign(payload, secret, {
    expiresIn: normalizeExpiresIn(),
  })
}

export const verifyToken = (token) => {
  const secret = getJwtSecret()

  if (!secret) {
    throw createHttpError(500, 'JWT secret is not configured')
  }

  return jwt.verify(token, secret)
}