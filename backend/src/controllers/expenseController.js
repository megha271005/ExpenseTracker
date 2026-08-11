import {
  createExpenseRecord,
  deleteExpenseRecord,
  getExpenseRecord,
  listExpenseRecords,
  updateExpenseRecord,
} from '../services/expenseService.js'

const sendSuccess = (response, statusCode, message, data, pagination) => {
  const payload = { success: true, message, data }

  if (pagination) {
    payload.pagination = pagination
  }

  response.status(statusCode).json(payload)
}

export const create = async (request, response, next) => {
  try {
    const expense = await createExpenseRecord(request.user.id, request.body, request.app.locals.dependencies)
    sendSuccess(response, 201, 'Expense created', expense)
  } catch (error) {
    next(error)
  }
}

export const list = async (request, response, next) => {
  try {
    const result = await listExpenseRecords(request.user.id, request.query, request.app.locals.dependencies)
    sendSuccess(response, 200, 'Expenses fetched', result.items, result.pagination)
  } catch (error) {
    next(error)
  }
}

export const getById = async (request, response, next) => {
  try {
    const expense = await getExpenseRecord(request.user.id, request.params.id, request.app.locals.dependencies)
    sendSuccess(response, 200, 'Expense fetched', expense)
  } catch (error) {
    next(error)
  }
}

export const update = async (request, response, next) => {
  try {
    const expense = await updateExpenseRecord(
      request.user.id,
      request.params.id,
      request.body,
      request.app.locals.dependencies
    )
    sendSuccess(response, 200, 'Expense updated', expense)
  } catch (error) {
    next(error)
  }
}

export const remove = async (request, response, next) => {
  try {
    await deleteExpenseRecord(request.user.id, request.params.id, request.app.locals.dependencies)
    response.status(200).json({ success: true, message: 'Expense deleted' })
  } catch (error) {
    next(error)
  }
}