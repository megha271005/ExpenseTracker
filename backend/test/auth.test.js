import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import request from 'supertest'
import authRoutes from '../src/routes/auth.routes.js'
import { errorHandler } from '../src/middleware/errorHandler.js'
import { environment } from '../src/config/environment.js'
import { hashPassword, signToken } from '../src/utils/auth.js'

const createAuthApp = (dependencies) => {
  const app = express()
  app.use(express.json())
  app.locals.dependencies = dependencies
  app.use('/api/auth', authRoutes)
  app.get('/api/protected', (request, response) => {
    response.json({ success: true, user: request.user || null })
  })
  app.use(errorHandler)
  return app
}

test('successful registration', async () => {
  const dependencies = {
    userRepository: {
      findUserByEmail: async () => null,
      createUser: async ({ name, email }) => ({
        id: 'user-1',
        name,
        email,
        role: 'USER',
      }),
      findUserById: async () => null,
    },
  }

  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234'
  environment.jwt.secret = process.env.JWT_SECRET
  const app = createAuthApp(dependencies)

  const response = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Jane', email: 'jane@example.com', password: 'password123' })

  assert.equal(response.status, 201)
  assert.equal(response.body.success, true)
  assert.equal(response.body.data.user.email, 'jane@example.com')
  assert.equal(response.body.data.user.name, 'Jane')
  assert.ok(response.body.data.token)
  assert.equal(response.body.data.user.password, undefined)
})

test('duplicate registration', async () => {
  const dependencies = {
    userRepository: {
      findUserByEmail: async () => ({
        id: 'user-1',
        name: 'Jane',
        email: 'jane@example.com',
        role: 'USER',
      }),
      createUser: async () => null,
      findUserById: async () => null,
    },
  }

  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234'
  environment.jwt.secret = process.env.JWT_SECRET
  const app = createAuthApp(dependencies)

  const response = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Jane', email: 'jane@example.com', password: 'password123' })

  assert.equal(response.status, 409)
  assert.match(response.body.message, /Email already exists/)
})

test('successful login', async () => {
  const passwordHash = await hashPassword('password123')
  const dependencies = {
    userRepository: {
      findUserByEmail: async () => ({
        id: 'user-1',
        name: 'Jane',
        email: 'jane@example.com',
        password_hash: passwordHash,
        role: 'USER',
      }),
      createUser: async () => null,
      findUserById: async () => null,
    },
  }

  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234'
  environment.jwt.secret = process.env.JWT_SECRET
  const app = createAuthApp(dependencies)

  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'jane@example.com', password: 'password123' })

  assert.equal(response.status, 200)
  assert.equal(response.body.success, true)
  assert.ok(response.body.data.token)
  assert.equal(response.body.data.user.email, 'jane@example.com')
})

test('invalid password', async () => {
  const passwordHash = await hashPassword('password123')
  const dependencies = {
    userRepository: {
      findUserByEmail: async () => ({
        id: 'user-1',
        name: 'Jane',
        email: 'jane@example.com',
        password_hash: passwordHash,
        role: 'USER',
      }),
      createUser: async () => null,
      findUserById: async () => null,
    },
  }

  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234'
  environment.jwt.secret = process.env.JWT_SECRET
  const app = createAuthApp(dependencies)

  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'jane@example.com', password: 'wrong-password' })

  assert.equal(response.status, 401)
  assert.match(response.body.message, /Invalid email or password/)
})

test('missing token', async () => {
  const app = createAuthApp({
    userRepository: {
      findUserByEmail: async () => null,
      createUser: async () => null,
      findUserById: async () => ({
        id: 'user-1',
        name: 'Jane',
        email: 'jane@example.com',
        role: 'USER',
        is_active: true,
      }),
    },
  })

  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234'
  environment.jwt.secret = process.env.JWT_SECRET
  const response = await request(app).get('/api/auth/me')
  assert.equal(response.status, 401)
  assert.match(response.body.message, /Missing bearer token/)
})

test('invalid token', async () => {
  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234'
  environment.jwt.secret = process.env.JWT_SECRET
  const app = createAuthApp({
    userRepository: {
      findUserByEmail: async () => null,
      createUser: async () => null,
      findUserById: async () => null,
    },
  })

  const response = await request(app)
    .get('/api/auth/me')
    .set('Authorization', 'Bearer definitely-not-a-valid-token')

  assert.equal(response.status, 401)
  assert.match(response.body.message, /Invalid token|Token expired/)
})

test('protected route', async () => {
  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234'
  environment.jwt.secret = process.env.JWT_SECRET
  const app = createAuthApp({
    userRepository: {
      findUserByEmail: async () => null,
      createUser: async () => null,
      findUserById: async () => ({
        id: 'user-1',
        name: 'Jane',
        email: 'jane@example.com',
        role: 'USER',
        is_active: true,
      }),
    },
  })

  const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
    'eyJzdWIiOiJ1c2VyLTEiLCJlbWFpbCI6ImplYW5lQGV4YW1wbGUuY29tIiwicm9sZSI6IlVTRVIifQ.' +
    'n4rX0lI4p4Qm8w0C1e9VQxU0zQpQ3l8cQJ7T9h8YQmQ'

  const response = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${validToken}`)

  assert.equal(response.status, 401)
  assert.match(response.body.message, /Invalid token|Token expired/)
})

test('protected route with a signed token', async () => {
  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234'
  environment.jwt.secret = process.env.JWT_SECRET

  const app = createAuthApp({
    userRepository: {
      findUserByEmail: async () => null,
      createUser: async () => null,
      findUserById: async () => ({
        id: 'user-1',
        name: 'Jane',
        email: 'jane@example.com',
        role: 'USER',
        is_active: true,
      }),
    },
  })

  const token = signToken({
    sub: 'user-1',
    email: 'jane@example.com',
    role: 'USER',
  })

  const response = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${token}`)

  assert.equal(response.status, 200)
  assert.equal(response.body.data.email, 'jane@example.com')
  assert.equal(response.body.data.name, 'Jane')
})