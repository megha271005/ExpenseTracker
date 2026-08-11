import express from 'express'
import cors from 'cors'
import { corsOptions } from './config/cors.js'
import { requestLogger } from './middleware/requestLogger.js'
import authRoutes from './routes/auth.routes.js'
import expenseRoutes from './routes/expense.routes.js'
import healthRoutes from './routes/health.routes.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()

app.disable('x-powered-by')
app.use(cors(corsOptions))
app.use(express.json())
app.use(requestLogger)

app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/expenses', expenseRoutes)

app.use(notFound)
app.use(errorHandler)

export default app