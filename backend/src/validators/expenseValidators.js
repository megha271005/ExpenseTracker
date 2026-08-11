import { body, param, query } from 'express-validator'

const categoryIdValidator = body('categoryId')
  .isUUID(4)
  .withMessage('Valid categoryId is required')

const descriptionValidator = body('description')
  .isString()
  .trim()
  .notEmpty()
  .withMessage('Description is required')
  .isLength({ max: 500 })
  .withMessage('Description must be 500 characters or fewer')

const amountValidator = body('amount')
  .isFloat({ gt: 0 })
  .withMessage('Amount must be greater than 0')
  .toFloat()

const expenseDateValidator = body('expenseDate')
  .isISO8601({ strict: true })
  .withMessage('Valid expenseDate is required')
  .toDate()

const sortByValues = ['expenseDate', 'amount', 'description', 'createdAt', 'updatedAt', 'category']
const sortOrderValues = ['asc', 'desc']

export const createExpenseValidators = [
  categoryIdValidator,
  amountValidator,
  descriptionValidator,
  expenseDateValidator,
]

export const updateExpenseValidators = [
  categoryIdValidator,
  amountValidator,
  descriptionValidator,
  expenseDateValidator,
]

export const expenseIdValidators = [param('id').isUUID(4).withMessage('Valid expense id is required')]

export const expenseListValidators = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100')
    .toInt(),
  query('search').optional().isString().trim(),
  query('category').optional().isUUID(4).withMessage('category must be a valid UUID'),
  query('from').optional().isISO8601({ strict: true }).withMessage('from must be a valid date'),
  query('to').optional().isISO8601({ strict: true }).withMessage('to must be a valid date'),
  query('sortBy').optional().isIn(sortByValues).withMessage('Invalid sortBy value'),
  query('sortOrder').optional().isIn(sortOrderValues).withMessage('Invalid sortOrder value'),
]