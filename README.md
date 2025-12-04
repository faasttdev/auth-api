# Authentication API

> Fun project built for learning purposes. A simple JWT authentication API made quickly.

## About

Basic authentication API with JWT, refresh tokens, and role-based access control. Built as a personal project to explore security concepts in REST APIs.

## Features

- JWT authentication with access and refresh tokens
- Password hashing with bcrypt (12 rounds)
- Refresh tokens stored as hash in database
- Role system (USER, ADMIN, SUPERADMIN)
- Rate limiting on login (brute force protection)
- Data validation with Zod
- 100% TypeScript
- Modular architecture (controllers, services, repositories)

## Installation

```bash
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure the variables:

```bash
cp .env.example .env
```

**IMPORTANT**: Change JWT secrets in production!

## Run Migrations

```bash
npm run migrate
```

## Development

```bash
npm run dev
```

## Production

```bash
npm run build
npm start
```

## Routes

### Authentication (Public)

- `POST /auth/signup` - Create account
- `POST /auth/login` - Login (rate limited: 5 req/min)
- `POST /auth/refresh` - Renew access token

### Authentication (Protected)

- `POST /auth/logout` - Logout (revokes refresh tokens)

### Users

- `GET /me` - Get logged user data
- `GET /users` - List users (ADMIN+)
- `PATCH /users/:id` - Update user (ADMIN+)
- `DELETE /users/:id` - Delete user (ADMIN+)

## Security

- Passwords: bcrypt with 12 salt rounds
- Refresh tokens: stored as hash in database
- Access token: 15 minutes validity
- Refresh token: 7 days validity
- Rate limiting: 5 login attempts per minute
- Data validation on all routes
- Authentication and authorization middleware
- HTTPS required in production

## Authentication Flow

1. User signs up → receives user data
2. User logs in → receives access + refresh token
3. Client uses access token in requests
4. When access expires → calls /auth/refresh with refresh token
5. Receives new token pair
6. On logout → refresh token is revoked from database

## Structure

```
src/
├── config/          # Configuration and environment variables
├── controllers/     # Route controllers
├── database/        # Connection and migrations
├── middleware/      # Auth, validation, rate limit, errors
├── repositories/    # Database access
├── routes/          # Route definitions
├── services/        # Business logic
├── types/           # TypeScript types
├── utils/           # Utilities (crypto, uuid)
└── server.ts        # Entry point
```

## Disclaimer

This is a study project built quickly. Not recommended for production use without proper review and testing.

---

made with 💘 by fast