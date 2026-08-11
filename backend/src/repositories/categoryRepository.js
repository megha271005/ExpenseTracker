import { query } from '../db/index.js'

const execute = (clientOrPool) => clientOrPool || { query }

export const listCategoriesForUser = async (userId) => {
  const result = await query(
    `
      SELECT id, owner_user_id, name, category_type, is_default, created_at, updated_at
      FROM categories
      WHERE owner_user_id = $1
         OR is_default = TRUE
      ORDER BY is_default DESC, category_type ASC, name ASC
    `,
    [userId]
  )

  return result.rows
}

export const findCategoryByOwnerAndName = async ({ ownerUserId, categoryType, name }) => {
  const result = await query(
    `
      SELECT id, owner_user_id, name, category_type, is_default, created_at, updated_at
      FROM categories
      WHERE owner_user_id = $1
        AND category_type = $2
        AND name = $3
      LIMIT 1
    `,
    [ownerUserId, categoryType, name]
  )

  return result.rows[0] || null
}

export const createCategory = async (
  { ownerUserId, categoryType, name, isDefault = false },
  clientOrPool
) => {
  const executor = execute(clientOrPool)
  const result = await executor.query(
    `
      INSERT INTO categories (owner_user_id, name, category_type, is_default)
      VALUES ($1, $2, $3, $4)
      RETURNING id, owner_user_id, name, category_type, is_default, created_at, updated_at
    `,
    [ownerUserId, name, categoryType, isDefault]
  )

  return result.rows[0]
}

export const findCategoryByOwnerAndNameWithClient = async (
  { ownerUserId, categoryType, name },
  clientOrPool
) => {
  const executor = execute(clientOrPool)
  const result = await executor.query(
    `
      SELECT id, owner_user_id, name, category_type, is_default, created_at, updated_at
      FROM categories
      WHERE owner_user_id = $1
        AND category_type = $2
        AND name = $3
      LIMIT 1
    `,
    [ownerUserId, categoryType, name]
  )

  return result.rows[0] || null
}

export const findExpenseCategoryByIdForUser = async ({ categoryId, userId }, clientOrPool) => {
  const executor = execute(clientOrPool)
  const result = await executor.query(
    `
      SELECT id, owner_user_id, name, category_type, is_default, created_at, updated_at
      FROM categories
      WHERE id = $1
        AND category_type = 'EXPENSE'
        AND (owner_user_id = $2 OR is_default = TRUE)
      LIMIT 1
    `,
    [categoryId, userId]
  )

  return result.rows[0] || null
}