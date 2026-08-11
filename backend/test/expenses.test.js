import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import request from 'supertest'
import expenseRoutes from '../src/routes/expense.routes.js'
import { errorHandler } from '../src/middleware/errorHandler.js'
import { signToken } from '../src/utils/auth.js'

const jwtSecret = 'test-secret-test-secret-test-secret-1234'
process.env.JWT_SECRET = jwtSecret

const user = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Jane User',
  email: 'jane@example.com',
  role: 'USER',
  is_active: true,
}

const token = signToken({ sub: user.id, role: user.role })

const createExpenseApp = (dependencies) => {
  const app = express()
  app.use(express.json())
  app.locals.dependencies = dependencies
  app.use('/api/expenses', expenseRoutes)
  app.use(errorHandler)
  return app
}

const baseDependencies = {
  userRepository: {
    findUserById: async () => user,
  },
  categoryRepository: {
    findExpenseCategoryByIdForUser: async ({ categoryId }) => ({
      id: categoryId,
      owner_user_id: user.id,
      name: 'Food',
      category_type: 'EXPENSE',
      is_default: true,
    }),
  },
  expenseRepository: {
    createExpense: async ({ userId, categoryId, amount, description, expenseDate }) => ({
      id: '22222222-2222-4222-8222-222222222222',
      user_id: userId,
      category_id: categoryId,
      amount,
      description,
      expense_date: expenseDate,
      created_at: new Date('2026-01-01T00:00:00Z').toISOString(),
      updated_at: new Date('2026-01-01T00:00:00Z').toISOString(),
    }),
    findExpenseByIdForUser: async ({ userId, expenseId }) =>
      expenseId === '22222222-2222-4222-8222-222222222222'
        ? {
            id: expenseId,
            user_id: userId,
            category_id: '33333333-3333-4333-8333-333333333333',
            amount: '12.50',
            description: 'Coffee',
            expense_date: '2026-01-01',
            created_at: '2026-01-01T00:00:00.000Z',
            updated_at: '2026-01-01T00:00:00.000Z',
            category_name: 'Food',
            category_type: 'EXPENSE',
            category_is_default: true,
          }
        : null,
    updateExpenseByIdForUser: async ({ userId, expenseId, categoryId, amount, description, expenseDate }) => ({
      id: expenseId,
      user_id: userId,
      category_id: categoryId,
      amount,
      description,
      expense_date: expenseDate,
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-02T00:00:00.000Z',
    }),
    deleteExpenseByIdForUser: async ({ expenseId }) => expenseId === '22222222-2222-4222-8222-222222222222',
    listExpensesForUser: async () => ({
      items: [
        {
          id: '22222222-2222-4222-8222-222222222222',
          user_id: user.id,
          category_id: '33333333-3333-4333-8333-333333333333',
          amount: '12.50',
          description: 'Coffee',
          expense_date: '2026-01-01',
          created_at: '2026-01-01T00:00:00.000Z',
          updated_at: '2026-01-01T00:00:00.000Z',
          category_name: 'Food',
          category_type: 'EXPENSE',
          category_is_default: true,
        },
      ],
      totalItems: 1,
    }),
  },
}

test('successful expense creation', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .post('/api/expenses')
    .set('Authorization', `Bearer ${token}`)
    .send({
      categoryId: '33333333-3333-4333-8333-333333333333',
      amount: 12.5,
      description: 'Coffee',
      expenseDate: '2026-01-01',
    })

  assert.equal(response.status, 201)
  assert.equal(response.body.success, true)
  assert.equal(response.body.data.description, 'Coffee')
  assert.equal(response.body.data.category.name, 'Food')
})

test('list expenses with pagination metadata', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .get('/api/expenses?page=1&limit=10&search=coffee&category=33333333-3333-4333-8333-333333333333&from=2026-01-01&to=2026-01-31&sortBy=expenseDate&sortOrder=desc')
    .set('Authorization', `Bearer ${token}`)

  assert.equal(response.status, 200)
  assert.equal(response.body.success, true)
  assert.equal(response.body.data.length, 1)
  assert.deepEqual(response.body.pagination, {
    page: 1,
    limit: 10,
    totalItems: 1,
    totalPages: 1,
  })
})

test('get expense by id', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .get('/api/expenses/22222222-2222-4222-8222-222222222222')
    .set('Authorization', `Bearer ${token}`)

  assert.equal(response.status, 200)
  assert.equal(response.body.data.description, 'Coffee')
})

test('update expense', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .put('/api/expenses/22222222-2222-4222-8222-222222222222')
    .set('Authorization', `Bearer ${token}`)
    .send({
      categoryId: '33333333-3333-4333-8333-333333333333',
      amount: 18,
      description: 'Lunch',
      expenseDate: '2026-01-02',
    })

  assert.equal(response.status, 200)
  assert.equal(response.body.data.description, 'Lunch')
})

test('delete expense', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .delete('/api/expenses/22222222-2222-4222-8222-222222222222')
    .set('Authorization', `Bearer ${token}`)

  assert.equal(response.status, 200)
  assert.match(response.body.message, /Expense deleted/)
})

test('expense not found', async () => {
  const app = createExpenseApp({
    ...baseDependencies,
    expenseRepository: {
      ...baseDependencies.expenseRepository,
      findExpenseByIdForUser: async () => null,
    },
  })

  const response = await request(app)
    .get('/api/expenses/22222222-2222-4222-8222-222222222222')
    .set('Authorization', `Bearer ${token}`)

  assert.equal(response.status, 404)
  assert.match(response.body.message, /Expense not found/)
})

test('invalid amount', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .post('/api/expenses')
    .set('Authorization', `Bearer ${token}`)
    .send({
      categoryId: '33333333-3333-4333-8333-333333333333',
      amount: 0,
      description: 'Coffee',
      expenseDate: '2026-01-01',
    })

  assert.equal(response.status, 400)
  assert.equal(response.body.success, false)
})

test('invalid category', async () => {
  const app = createExpenseApp({
    ...baseDependencies,
    categoryRepository: {
      findExpenseCategoryByIdForUser: async () => null,
    },
  })

  const response = await request(app)
    .post('/api/expenses')
    .set('Authorization', `Bearer ${token}`)
    .send({
      categoryId: '33333333-3333-4333-8333-333333333333',
      amount: 10,
      description: 'Coffee',
      expenseDate: '2026-01-01',
    })

  assert.equal(response.status, 400)
  assert.match(response.body.message, /Invalid category/)
})

test('invalid dates', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .get('/api/expenses?from=2026-02-01&to=2026-01-01')
    .set('Authorization', `Bearer ${token}`)

  assert.equal(response.status, 400)
  assert.match(response.body.message, /Invalid date range/)
})

test('invalid pagination values', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .get('/api/expenses?page=0&limit=0')
    .set('Authorization', `Bearer ${token}`)

  assert.equal(response.status, 400)
  assert.equal(response.body.success, false)
})

test('missing token', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app).get('/api/expenses')

  assert.equal(response.status, 401)
  assert.match(response.body.message, /Missing bearer token/)
})

test('invalid token', async () => {
  const app = createExpenseApp(baseDependencies)

  const response = await request(app)
    .get('/api/expenses')
    .set('Authorization', 'Bearer invalid-token')

  assert.equal(response.status, 401)
  assert.match(response.body.message, /Invalid token|Token expired/)
})