<div align="center">

# ☕ Cafetería Manhattan

**Full-stack web app for a coffee shop: online ordering, loyalty points and an admin panel**

[**Live demo →**](https://cafe-manhattan-iota.vercel.app)

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

<img src="docs/home.webp" alt="Cafetería Manhattan home page" width="100%">

</div>

## About

Team project that covers the full flow of a coffee shop: customers browse the menu, order and earn points, while staff manage orders, products and promotions from an admin panel. The site is in Spanish.

## Screenshots

### Customer site

<table>
  <tr>
    <td><img src="docs/menu.webp" alt="Menu with categories and search"></td>
    <td><img src="docs/cart.webp" alt="Shopping cart and order summary"></td>
    <td><img src="docs/rewards.webp" alt="Rewards redeemable with points"></td>
  </tr>
  <tr>
    <td align="center">Menu</td>
    <td align="center">Cart</td>
    <td align="center">Rewards</td>
  </tr>
</table>

### Admin panel

<table>
  <tr>
    <td><img src="docs/admin-orders.webp" alt="Order management"></td>
    <td><img src="docs/admin-products.webp" alt="Product catalog"></td>
    <td><img src="docs/admin-log.webp" alt="Admin audit log"></td>
  </tr>
  <tr>
    <td align="center">Orders</td>
    <td align="center">Products</td>
    <td align="center">Audit log</td>
  </tr>
</table>

<sub>Customer names are blurred.</sub>

## Features

**Customers**
- 🛒 Menu with categories and search, cart and checkout (card or cash).
- 🎁 Loyalty program: earn points with every order and redeem them for products.
- 📦 Order history and profile.

**Admins**
- 📋 Order management with statuses: pending, preparing, out for delivery, delivered.
- 🗂️ Products, categories, promotions and rewards, with image uploads.
- 👥 Customer and admin accounts, plus an audit log of every admin action.

**Backend**
- 🔐 JWT authentication with bcrypt-hashed passwords.
- 🛡️ Helmet, rate limiting, input validation and XSS sanitization.
- 🖼️ Image storage on Cloudinary.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express, JWT, bcrypt, Multer |
| Database | PostgreSQL |
| Deployment | Vercel (frontend and API), Cloudinary (images) |

## Run locally

1. **Backend:** in `backend/`, create a `.env` with `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` and `FRONTEND_ORIGIN`, then run:
   ```bash
   npm install
   npm run db:init
   npm run dev
   ```
2. **Frontend:** in `frontend/`, run `npm install` and `npm run dev`. Vite proxies `/api` to the backend on port 3001.

## Team

| Role | Member |
|---|---|
| Backend (full) | [Axl](https://github.com/Axl-STD) |
| Frontend, customer site | [demataabnerjosue-maker](https://github.com/demataabnerjosue-maker) |
| Frontend, admin panel | [MADS1906](https://github.com/MADS1906) |
| Project manager, frontend and backend support | [EDW-INC](https://github.com/EDW-INC) |
| QA | Team member |
