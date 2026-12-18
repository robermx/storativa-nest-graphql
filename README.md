<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

# GraphQL Storativa Backend

Storativa uses NestJS and MongoDB to serve a GraphQL API at `/graphql` and REST endpoints for authentication at `/auth`. Both APIs use the same session cookie.

## Authentication and authorization

- **Registration and verification.** Signing up creates an account, sends a verification link through Resend, and starts a session. Users can request another link while signed in. Verifying the address invalidates the remaining verification links for that account.
- **Access control.** Users can sign in before verifying their email. The Users and Storativas GraphQL resolvers require an active account with a verified email. User queries also check roles, and only admins can block users.
- **Sessions.** MongoDB stores server-side sessions in `auth_sessions`. A session expires after 3 days of inactivity or 14 days from sign-in, whichever comes first. Users can list sessions, revoke one, or sign out everywhere.
- **Passwords.** Users can change their password by providing the current one or recover access through an emailed link. Both flows revoke all sessions and require a fresh sign-in. Successful sign-in upgrades legacy bcrypt hashes to scrypt.
- **Request protection.** NestJS applies CSRF protection, validates request bodies, rejects unexpected fields, and rate-limits authentication attempts.

### Authentication endpoints

Use JSON request bodies. Keep the session cookie returned by sign-up or sign-in for authenticated requests, including GraphQL queries.

| Method and path | JSON fields | Result |
| --- | --- | --- |
| `POST /auth/sign-up` | `fullName`, `email`, `password` | Creates an account and starts a session. |
| `POST /auth/sign-in` | `email`, `password` | Starts a session. |
| `GET /auth/me` | — | Returns the signed-in user and verification status. |
| `POST /auth/verify-email` | `token` | Verifies the email address. |
| `POST /auth/resend-verification` | — | Sends a new link to the signed-in user's unverified address. |
| `POST /auth/forgot-password` | `email` | Returns `202 Accepted` whether or not the account exists. |
| `POST /auth/reset-password` | `token`, `password` | Sets a new password using a recovery link. |
| `POST /auth/change-password` | `currentPassword`, `newPassword` | Changes the signed-in user's password. |
| `GET /auth/sessions` | — | Lists the user's sessions and identifies the current one. |
| `DELETE /auth/sessions/:id` | — | Revokes one of the user's sessions. |
| `POST /auth/sign-out` | — | Ends the current session. |
| `POST /auth/sign-out-everywhere` | — | Ends all sessions for the signed-in user. |

### Email links

Resend delivers links to the frontend. The frontend reads the `token` query parameter and submits it in the JSON body of the corresponding API request.

| Frontend path | Valid for | API endpoint |
| --- | --- | --- |
| `/verify-email` | 24 hours | `POST /auth/verify-email` |
| `/reset-password` | 1 hour | `POST /auth/reset-password` |

MongoDB stores SHA-256 hashes of single-use tokens in `auth_email_tokens`. The API checks expiration when a token is submitted. A MongoDB TTL index removes expired records.

## Technology

- Node.js 26 and pnpm 12.30.1
- NestJS 12, Apollo, GraphQL, TypeScript, and Mongoose
- MongoDB 9.0.2

## Prerequisites and installation

Install Node.js 24+, pnpm 12.10.1, and Docker Desktop (or have access to a MongoDB instance). Then, from this directory:

```bash
pnpm install
cp .env.template .env
```

## Configuration

Edit `.env` before starting the API. Zod validates these settings at startup. Replace the example Resend credentials with your API key and a sender address on your verified domain. Set `FRONTEND_URL` to the frontend origin without a trailing slash.

```env
NODE_ENV=local
PORT=3000
MONGODB_DATABASE=storativa-db
MONGODB_PORT=27019
MONGODB_URI=mongodb://localhost
RESEND_API_KEY=replace_with_your_resend_api_key
RESEND_FROM_EMAIL=auth@example.com
RESEND_FROM_NAME=Storativa
FRONTEND_URL=http://localhost:5173
```

## Run locally

Start MongoDB and the API. Skip the Docker command if you already have a running MongoDB instance.

```bash
docker compose up -d mongo
pnpm start:dev
```

## Commands

```bash
pnpm start          # starts the API
pnpm start:dev      # starts the API in watch mode
pnpm start:debug    # watch mode with the Node.js inspector
pnpm build          # builds to dist/
pnpm test           # runs unit tests
pnpm test:e2e       # runs end-to-end tests
pnpm start:prod     # runs dist/main
pnpm release        # runs release-it
```
