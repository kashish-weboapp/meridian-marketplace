# Meridian Marketplace

A full-stack MERN multi-vendor marketplace starter with a customer storefront, seller tools, and admin-ready role-based API.

## Project structure

```text
meridian-marketplace/
├── backend/                 # Express API, MongoDB models, auth and marketplace routes
│   ├── src/
│   │   ├── config/           # Database connection
│   │   ├── middleware/       # JWT authentication and authorization
│   │   ├── models/           # User, Product, Order
│   │   ├── routes/           # Auth, products, orders
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
├── frontend/                # React + Vite customer and seller experience
│   └── src/
│       ├── components/
│       ├── lib/
│       ├── App.jsx
│       └── styles.css
└── package.json              # Root development scripts
```

## Requirements

- Node.js 20+
- MongoDB local instance or MongoDB Atlas database

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
2. Install dependencies: `npm run install:all`
3. Start API and frontend together: `npm run dev`
4. Open the Vite URL (usually `http://localhost:5173`). The API runs on port 5000.

To create an administrator, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the backend environment, then run `npm --prefix backend run seed:admin`. Do not use a real or reused password in development.

## Included MVP flows

- Account registration and login with hashed passwords and signed JWTs; roles are customer, seller, and admin.
- Product catalog search, category filtering, product detail data, seller product creation/edit/deletion, and inventory tracking.
- Authenticated customer checkout and order history; sellers can view relevant orders and update fulfillment status.
- API validation, centralized error responses, CORS configuration, and basic security headers.

## API overview

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create customer or seller account |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/auth/me` | Signed in | Current account |
| GET | `/api/products` | Public | Search/filter catalog |
| GET | `/api/products/:id` | Public | Product details |
| POST/PATCH/DELETE | `/api/products` or `/api/products/:id` | Seller/admin | Manage a product |
| POST | `/api/orders` | Signed-in customer | Place an order |
| GET | `/api/orders/mine` | Signed in | Customer order history |
| GET | `/api/orders/seller` | Seller/admin | Orders containing seller products |
| PATCH | `/api/orders/:id/status` | Seller/admin | Update fulfillment status |

## Next production steps

This repository is an MVP foundation, not a payment-ready production store. Before launch, add a payment provider with verified webhooks, transactional inventory/order writes (MongoDB replica set), rate limiting, email delivery, image storage, automated tests, observability, and deployment secrets/configuration. Never put secrets in frontend environment variables or commit `.env` files.
