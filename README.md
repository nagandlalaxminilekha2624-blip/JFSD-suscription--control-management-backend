# Subscription Control Management System (Backend)

A REST API where users subscribe to a plan and admins manage plans and view all subscriptions. A user can have only one active subscription at a time.

## Live Links
- Backend (Render): https://jfsd-suscription-control-management.onrender.com
- GitHub: https://github.com/nagandlalaxminilekha2624-blip/JFSD-suscription--control-management-backend

## Tech Stack
Node.js, Express, MongoDB (Atlas), Mongoose, JWT, bcryptjs

## User Roles and Permissions
- USER: register/login, view plans, subscribe to a plan, view own subscription
- ADMIN: register/login (requires admin key), create and manage plans, view all user subscriptions

## API Endpoints
- POST /api/auth/register
- POST /api/auth/login
- GET /api/plans
- POST /api/plans (ADMIN only)
- POST /api/subscriptions (USER) - subscribe to a plan
- GET /api/subscriptions/me (USER) - view own subscription status
- PATCH /api/subscriptions/me/cancel (USER) - cancel own subscription
- GET /api/subscriptions (ADMIN) - view all user subscriptions

All endpoints except register and login require header: Authorization: Bearer <token>

## Database Collections
- User: name, email, password (hashed), role
- Plan: name, description, price, durationDays, isActive
- Subscription: user, plan, planName, price, startDate, status

## Business Rule
A user can have only one active subscription. If a user already has an active subscription, a new subscribe request is rejected.

## Run Locally
1. cd backend
2. npm install
3. Copy .env.example to .env and fill in the values
4. npm run dev


## Test Accounts
- USER: demouser@test.com / User@12345
- ADMIN: admindemo@test.com / Admin@12345
