import { Router } from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { validateRequest } from '../middleware/validateRequest.js'
import {
  createExpenseValidators,
  expenseIdValidators,
  expenseListValidators,
  updateExpenseValidators,
} from '../validators/expenseValidators.js'
import { create, getById, list, remove, update } from '../controllers/expenseController.js'

const router = Router()

router.use(authenticate)

router.post('/', createExpenseValidators, validateRequest, create)
router.get('/', expenseListValidators, validateRequest, list)
router.get('/:id', expenseIdValidators, validateRequest, getById)
router.put('/:id', expenseIdValidators, updateExpenseValidators, validateRequest, update)
router.delete('/:id', expenseIdValidators, validateRequest, remove)

export default router