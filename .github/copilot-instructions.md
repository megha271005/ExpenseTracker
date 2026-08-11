# Expense Tracker - Copilot Instructions

## Project Goal

This project is a production-style full-stack Expense Tracker designed to demonstrate skills required for Full Stack Developer roles.

The target architecture is:

Frontend:
- React
- Vite
- Tailwind CSS
- React Router
- Axios

Backend:
- Node.js
- Express.js
- RESTful APIs

Database:
- PostgreSQL

Authentication:
- JWT
- bcrypt

Deployment:
- Frontend: Vercel or equivalent
- Backend: Render/AWS or equivalent
- Database: PostgreSQL-compatible hosted database

## Core Rules

1. Never delete working functionality without explicit approval.
2. Never rewrite the entire project when a targeted change is sufficient.
3. Inspect existing code before modifying it.
4. Preserve existing UI functionality unless a UI change is explicitly requested.
5. Prefer clean, modular, maintainable architecture.
6. Use async/await instead of promise chains where practical.
7. Never hardcode secrets, passwords, JWT secrets, database credentials or API keys.
8. Use environment variables for configuration.
9. Never commit .env files containing secrets.
10. Validate user input on the backend.
11. Never trust frontend validation alone.
12. Use appropriate HTTP status codes.
13. Implement centralized Express error handling.
14. Use parameterized SQL queries to prevent SQL injection.
15. Use PostgreSQL foreign keys and constraints appropriately.
16. Use database transactions whenever multiple related database operations must succeed or fail together.
17. Add indexes only where they provide a meaningful query-performance benefit.
18. Keep controllers thin.
19. Put business logic in services.
20. Keep database access in a separate data-access/repository layer where practical.
21. Keep React components focused and reusable.
22. Avoid unnecessary global state.
23. Use React hooks correctly.
24. Avoid unnecessary useEffect calls.
25. Handle loading, success and error states in the UI.
26. Do not expose sensitive backend errors to users.
27. Add tests for important business logic and API behavior.
28. Run tests and builds after significant changes.
29. Do not claim a feature is complete until it has been tested.
30. Explain important architectural decisions in comments or documentation when useful.

## Target Backend Structure

Use a structure similar to:

backend/
  src/
    config/
    controllers/
    middleware/
    routes/
    services/
    repositories/
    validators/
    utils/
    db/
    app.js
    server.js

Do not force this structure if the existing project has a better justified structure.

## REST API Rules

Use standard HTTP methods:

GET
POST
PUT/PATCH
DELETE

Use appropriate status codes such as:

200 OK
201 Created
204 No Content
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity
500 Internal Server Error

## Database Rules

PostgreSQL must use:

- Primary keys
- Foreign keys
- NOT NULL constraints where appropriate
- UNIQUE constraints where appropriate
- CHECK constraints where useful
- Indexes for frequently queried columns
- Transactions for multi-step operations

Never construct SQL queries by directly concatenating user input.

## Authentication Rules

Passwords must never be stored as plaintext.

Use bcrypt for password hashing.

Use JWT for authentication.

Protected API routes must verify JWTs through middleware.

Never put sensitive information inside JWT payloads.

## React Rules

Use functional components.

Use hooks appropriately.

Use React Router for client-side routing.

Use Axios for API communication.

Components should not contain large amounts of business logic.

Handle:

- Loading states
- Empty states
- Error states
- Form validation
- API errors

## Code Quality

Prefer:

- Clear names
- Small functions
- Single responsibility
- Reusable utilities
- Consistent error handling
- Consistent API response structure

Avoid:

- Duplicate code
- Giant components
- Giant controllers
- Hardcoded configuration
- Dead code
- Unnecessary dependencies

## Interview Readiness

Every major feature should be explainable by the developer.

When implementing a feature, be prepared to explain:

1. Why the technology was chosen
2. How the request flows through the system
3. How data is stored
4. How errors are handled
5. How authentication works
6. How the implementation scales
7. Potential security issues
8. Potential performance issues
9. Alternative approaches