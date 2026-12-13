# Subscription Control Management System (FSD-29)

## Overview
Users subscribe to plans; admins manage plans and view subscriptions. A user can have only **one active subscription** at a time.

## Tech Stack
Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs

## Roles and Permissions
| Action | USER | ADMIN |
|---|---|---|
| Register / Login | Yes | Yes (needs admin key) |
| View plans | Active only | All |
| Create / update / deactivate plans | No | Yes |
| Subscribe, view status, cancel | Yes | No |
| View all subscriptions | No | Yes |

## API Endpoints
All except register, login and `/` need `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Body |
|---|---|---|---|
| POST | /api/auth/register | Public | name, email, password, role?, adminKey? |
| POST | /api/auth/login | Public | email, password |
| GET | /api/auth/me | Any | |
| GET | /api/plans | Any | |
| POST | /api/plans | ADMIN | name, price, durationDays, description? |
| PUT | /api/plans/:id | ADMIN | fields to change |
| DELETE | /api/plans/:id | ADMIN | |
| POST | /api/subscriptions | USER | planId |
| GET | /api/subscriptions/me | USER | |
| PATCH | /api/subscriptions/me/cancel | USER | |
| GET | /api/subscriptions?status=ACTIVE | ADMIN | |

## Database Collections
- **users**: name, email (unique), password (hash), role
- **plans**: name (unique), description, price, durationDays, isActive, createdBy
- **subscriptions**: user, plan, planName, price, startDate, endDate, status (ACTIVE / EXPIRED / CANCELLED)

## Business Rule Enforcement
1. The API checks for an active subscription and returns 409.
2. A partial unique index on `user` (where status is ACTIVE) blocks simultaneous requests at database level.
3. Past-due subscriptions are marked EXPIRED before each check.

## Run Locally
1. `npm install`
2. Copy `.env.example` to `.env` and fill the values
3. `npm run dev`
4. In a second terminal: `npm test` (creates test records in the database)

## Live Links
- Backend: _add link_
- Frontend: _add link_
