import { createHttpError } from '../utils/httpError.js'
import {
  createExpense,
  deleteExpenseByIdForUser,
  findExpenseByIdForUser,
  listExpensesForUser,
  updateExpenseByIdForUser,
} from '../repositories/expenseRepository.js'
import { findExpenseCategoryByIdForUser } from '../repositories/categoryRepository.js'

const defaultDependencies = {
  expenseRepository: {
    createExpense,
    deleteExpenseByIdForUser,
    findExpenseByIdForUser,
    listExpensesForUser,
    updateExpenseByIdForUser,
  },
  categoryRepository: {
    findExpenseCategoryByIdForUser,
  },
}

const getDependencies = (dependencies = {}) => ({
  expenseRepository: dependencies.expenseRepository || defaultDependencies.expenseRepository,
  categoryRepository: dependencies.categoryRepository || defaultDependencies.categoryRepository,
  client: dependencies.client,
})

const normalizeExpense = (expense) => ({
  id: expense.id,
  userId: expense.user_id,
  categoryId: expense.category_id,
  category: expense.category_name
    ? {
        id: expense.category_id,
        name: expense.category_name,
        type: expense.category_type,
        isDefault: expense.category_is_default,
      }
    : undefined,
  amount: Number(expense.amount),
  description: expense.description,
  expenseDate: expense.expense_date,
  createdAt: expense.created_at,
  updatedAt: expense.updated_at,
})

const normalizePagination = ({ page = 1, limit = 10 }) => {
  const parsedPage = typeof page === 'string' ? Number.parseInt(page, 10) : page
  const parsedLimit = typeof limit === 'string' ? Number.parseInt(limit, 10) : limit

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    throw createHttpError(400, 'Invalid pagination value for page')
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    throw createHttpError(400, 'Invalid pagination value for limit')
  }

  return {
    page: parsedPage,
    limit: parsedLimit,
    offset: (parsedPage - 1) * parsedLimit,
  }
}

const normalizeDates = ({ from, to }) => {
  if (from && Number.isNaN(Date.parse(from))) {
    throw createHttpError(400, 'Invalid from date')
  }

  if (to && Number.isNaN(Date.parse(to))) {
    throw createHttpError(400, 'Invalid to date')
  }

  if (from && to && new Date(from) > new Date(to)) {
    throw createHttpError(400, 'Invalid date range')
  }

  return { from: from || null, to: to || null }
}

const getSortConfig = (sortBy = 'expenseDate', sortOrder = 'desc') => {
  const allowedSorts = {
    expenseDate: 'e.expense_date',
    amount: 'e.amount',
    description: 'e.description',
    createdAt: 'e.created_at',
    updatedAt: 'e.updated_at',
    category: 'c.name',
  }

  const normalizedOrder = String(sortOrder || 'desc').toLowerCase()

  if (!Object.prototype.hasOwnProperty.call(allowedSorts, sortBy)) {
    throw createHttpError(400, 'Invalid sortBy value')
  }

  if (!['asc', 'desc'].includes(normalizedOrder)) {
    throw createHttpError(400, 'Invalid sortOrder value')
  }

  return {
    sortColumn: allowedSorts[sortBy],
    sortOrder: normalizedOrder.toUpperCase(),
  }
}

const ensureExpenseCategory = async (userId, categoryId, dependencies) => {
  const category = await dependencies.categoryRepository.findExpenseCategoryByIdForUser(
    { categoryId, userId },
    dependencies.client
  )

  if (!category || category.category_type !== 'EXPENSE') {
    throw createHttpError(400, 'Invalid category')
  }

  return category
}

export const createExpenseRecord = async (userId, payload, dependencies = {}) => {
  const resolvedDependencies = getDependencies(dependencies)
  const category = await ensureExpenseCategory(userId, payload.categoryId, resolvedDependencies)

  const expense = await resolvedDependencies.expenseRepository.createExpense(
    {
      userId,
      categoryId: category.id,
      amount: payload.amount,
      description: payload.description,
      expenseDate: payload.expenseDate,
    },
    resolvedDependencies.client
  )

  return normalizeExpense({
    ...expense,
    category_name: category.name,
    category_type: category.category_type,
    category_is_default: category.is_default,
  })
}

export const getExpenseRecord = async (userId, expenseId, dependencies = {}) => {
  const resolvedDependencies = getDependencies(dependencies)
  const expense = await resolvedDependencies.expenseRepository.findExpenseByIdForUser(
    { userId, expenseId },
    resolvedDependencies.client
  )

  if (!expense) {
    throw createHttpError(404, 'Expense not found')
  }

  return normalizeExpense(expense)
}

export const listExpenseRecords = async (userId, queryParams = {}, dependencies = {}) => {
  const resolvedDependencies = getDependencies(dependencies)
  const { page, limit, offset } = normalizePagination(queryParams)
  const { from, to } = normalizeDates(queryParams)
  const sort = getSortConfig(queryParams.sortBy || 'expenseDate', queryParams.sortOrder || 'desc')

  let categoryId = null
  if (queryParams.category) {
    const category = await resolvedDependencies.categoryRepository.findExpenseCategoryByIdForUser(
      { categoryId: queryParams.category, userId },
      resolvedDependencies.client
    )

    if (!category) {
      throw createHttpError(400, 'Invalid category')
    }

    categoryId = category.id
  }

  const result = await resolvedDependencies.expenseRepository.listExpensesForUser(
    {
      userId,
      search: queryParams.search || '',
      categoryId,
      fromDate: from,
      toDate: to,
      limit,
      offset,
      sortBy: sort.sortColumn,
      sortOrder: sort.sortOrder,
    },
    resolvedDependencies.client
  )

  const items = result.items.map(normalizeExpense)

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems: result.totalItems,
      totalPages: Math.ceil(result.totalItems / limit),
    },
  }
}

export const updateExpenseRecord = async (userId, expenseId, payload, dependencies = {}) => {
  const resolvedDependencies = getDependencies(dependencies)
  const existingExpense = await resolvedDependencies.expenseRepository.findExpenseByIdForUser(
    { userId, expenseId },
    resolvedDependencies.client
  )

  if (!existingExpense) {
    throw createHttpError(404, 'Expense not found')
  }

  const category = await ensureExpenseCategory(userId, payload.categoryId, resolvedDependencies)

  const updatedExpense = await resolvedDependencies.expenseRepository.updateExpenseByIdForUser(
    {
      userId,
      expenseId,
      categoryId: category.id,
      amount: payload.amount,
      description: payload.description,
      expenseDate: payload.expenseDate,
    },
    resolvedDependencies.client
  )

  return normalizeExpense({
    ...updatedExpense,
    category_name: category.name,
    category_type: category.category_type,
    category_is_default: category.is_default,
  })
}

export const deleteExpenseRecord = async (userId, expenseId, dependencies = {}) => {
  const resolvedDependencies = getDependencies(dependencies)
  const deleted = await resolvedDependencies.expenseRepository.deleteExpenseByIdForUser(
    { userId, expenseId },
    resolvedDependencies.client
  )

  if (!deleted) {
    throw createHttpError(404, 'Expense not found')
  }
}