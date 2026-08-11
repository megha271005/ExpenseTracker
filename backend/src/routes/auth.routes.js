import { Router } from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { loginValidators, registerValidators } from '../validators/authValidators.js'
import { login, me, register } from '../controllers/authController.js'

const router = Router()

router.post('/register', registerValidators, validateRequest, register)
router.post('/login', loginValidators, validateRequest, login)
router.get('/me', authenticate, me)

export default router