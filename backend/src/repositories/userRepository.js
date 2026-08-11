import { query } from '../db/index.js'

export const findUserByEmail = async (email) => {
  const result = await query('SELECT * FROM users WHERE email = $1 LIMIT 1', [email])
  return result.rows[0] || null
}

export const findUserById = async (id) => {
  const result = await query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id])
  return result.rows[0] || null
}

export const createUser = async ({ name, email, passwordHash, role = 'USER' }) => {
  const result = await query(
    `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `,
    [name, email, passwordHash, role]
  )

  return result.rows[0]
}