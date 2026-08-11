import { query } from '../db/index.js'

const execute = (clientOrPool) => clientOrPool || { query }

export const createExpense = async (
  { userId, categoryId, amount, description, expenseDate },
  clientOrPool
) => {
  const executor = execute(clientOrPool)
  const result = await executor.query(
    `
      INSERT INTO expenses (user_id, category_id, entry_type, amount, description, expense_date)
      VALUES ($1, $2, 'EXPENSE', $3, $4, $5)
      RETURNING id, user_id, category_id, entry_type, amount, description, expense_date, created_at, updated_at
    `,
    [userId, categoryId, amount, description, expenseDate]
  )

  return result.rows[0]
}

export const findExpenseByIdForUser = async ({ userId, expenseId }, clientOrPool) => {
  const executor = execute(clientOrPool)
  const result = await executor.query(
    `
      SELECT
        e.id,
        e.user_id,
        e.category_id,
        e.entry_type,
        e.amount,
        e.description,
        e.expense_date,
        e.created_at,
        e.updated_at,
        c.name AS category_name,
        c.category_type AS category_type,
        c.is_default AS category_is_default
      FROM expenses e
      JOIN categories c ON c.id = e.category_id
      WHERE e.id = $1
        AND e.user_id = $2
        AND e.entry_type = 'EXPENSE'
      LIMIT 1
    `,
    [expenseId, userId]
  )

  return result.rows[0] || null
}

export const updateExpenseByIdForUser = async (
  { userId, expenseId, categoryId, amount, description, expenseDate },
  clientOrPool
) => {
  const executor = execute(clientOrPool)
  const result = await executor.query(
    `
      UPDATE expenses
      SET category_id = $1,
          amount = $2,
          description = $3,
          expense_date = $4
      WHERE id = $5
        AND user_id = $6
        AND entry_type = 'EXPENSE'
      RETURNING id, user_id, category_id, entry_type, amount, description, expense_date, created_at, updated_at
    `,
    [categoryId, amount, description, expenseDate, expenseId, userId]
  )

  return result.rows[0] || null
}

export const deleteExpenseByIdForUser = async ({ userId, expenseId }, clientOrPool) => {
  const executor = execute(clientOrPool)
  const result = await executor.query(
    `
      DELETE FROM expenses
      WHERE id = $1
        AND user_id = $2
        AND entry_type = 'EXPENSE'
    `,
    [expenseId, userId]
  )

  return result.rowCount > 0
}

export const listExpensesForUser = async (
  {
    userId,
    search = '',
    fromDate = null,
    toDate = null,
    categoryId = null,
    limit = 20,
    offset = 0,
    sortBy = 'expense_date',
    sortOrder = 'DESC',
  },
  clientOrPool
) => {
  const executor = execute(clientOrPool)
  const parameters = [userId]
  const conditions = ["e.user_id = $1", "e.entry_type = 'EXPENSE'"]

  if (search && String(search).trim()) {
    parameters.push(`%${String(search).trim()}%`)
    const index = parameters.length
    conditions.push(`(e.description ILIKE $${index} OR c.name ILIKE $${index})`)
  }

  if (fromDate) {
    parameters.push(fromDate)
    conditions.push(`e.expense_date >= $${parameters.length}`)
  }

  if (toDate) {
    parameters.push(toDate)
    conditions.push(`e.expense_date <= $${parameters.length}`)
  }

  if (categoryId) {
    parameters.push(categoryId)
    conditions.push(`e.category_id = $${parameters.length}`)
  }

  parameters.push(limit)
  parameters.push(offset)

  const filterParameters = parameters.slice(0, -2)
  const dataParameters = [...filterParameters, limit, offset]
  const whereClause = conditions.join(' AND ')

  const countResult = await executor.query(
    `
      SELECT COUNT(*)::int AS total_items
      FROM expenses e
      JOIN categories c ON c.id = e.category_id
      WHERE ${whereClause}
    `,
    filterParameters
  )

  const result = await executor.query(
    `
      SELECT
        e.id,
        e.user_id,
        e.category_id,
        e.entry_type,
        e.amount,
        e.description,
        e.expense_date,
        e.created_at,
        e.updated_at,
        c.name AS category_name,
        c.category_type AS category_type,
        c.is_default AS category_is_default
      FROM expenses e
      JOIN categories c ON c.id = e.category_id
      WHERE ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $${filterParameters.length + 1} OFFSET $${filterParameters.length + 2}
    `,
    dataParameters
  )

  return {
    items: result.rows,
    totalItems: countResult.rows[0] ? Number(countResult.rows[0].total_items) : 0,
  }
}