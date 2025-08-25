# 🚀 MERN Travel Booking System

A full-stack travel booking platform built with MongoDB, Express.js, React, and Node.js. Features include user authentication, package management, booking system, payment processing with Stripe, and PDF invoice generation.

## ✨ Features

- **User Authentication**: JWT-based auth with access/refresh tokens
- **Role-Based Access**: User and Admin roles with different permissions
- **Package Management**: Browse, filter, and book travel packages
- **Booking System**: Create bookings with dynamic pricing
- **Payment Processing**: Stripe integration for secure payments
- **Invoice Generation**: PDF invoices for completed bookings
- **Review System**: Rate and review travel packages
- **Responsive UI**: Modern React frontend with TailwindCSS

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4
- **Database**: MongoDB with Mongoose 7
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **Payments**: Stripe SDK
- **PDF**: PDFKit
- **Testing**: Jest + Supertest

### Frontend
- **Framework**: React 18 + Vite
- **Routing**: React Router 6
- **State Management**: React Query
- **Styling**: TailwindCSS
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios

## 📋 Prerequisites

- Node.js 18+
- PNPM 8+
- MongoDB (local or Atlas)
- Stripe account (for test keys)

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   pnpm i
   ```

2. **Environment setup**
   ```bash
   cp .env.example .env
   # Edit .env with your MongoDB URI and Stripe keys
   ```

3. **Seed database**
   ```bash
   pnpm seed
   ```

4. **Start development servers**
   ```bash
   pnpm dev
   ```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

## 🔑 Test Accounts

### Admin User
- **Email**: admin@travel.com
- **Password**: Admin@12345

### Test User
- **Email**: test@travel.com
- **Password**: Test@12345

## 💳 Stripe Test Cards

Use these test card numbers for payment testing:
- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 0002
- **Requires Authentication**: 4000 0025 0000 3155

## 📁 Project Structure

```
travel-booking/
├── server/                 # Backend Express.js application
│   ├── src/
│   │   ├── config/        # Environment configuration
│   │   ├── controllers/   # Route controllers
│   │   ├── db/           # Database connection & seeding
│   │   ├── middleware/   # Express middleware
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API route definitions
│   │   ├── utils/        # Utility functions
│   │   ├── app.ts        # Express app configuration
│   │   └── server.ts     # Server entry point
│   └── package.json
├── client/                # Frontend React application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── contexts/     # React contexts
│   │   ├── hooks/        # Custom hooks
│   │   ├── lib/          # API client & utilities
│   │   ├── pages/        # Page components
│   │   ├── styles/       # CSS & Tailwind
│   │   ├── types/        # TypeScript interfaces
│   │   ├── App.tsx       # Main app component
│   │   └── main.tsx      # App entry point
│   └── package.json
└── package.json           # Root workspace configuration
```

## 🧪 Testing

Run the test suite:
```bash
pnpm test
```

## 🏗️ Build & Deploy

### Development
```bash
pnpm dev          # Start both servers
pnpm --filter server dev    # Backend only
pnpm --filter client dev    # Frontend only
```

### Production
```bash
pnpm build        # Build both applications
pnpm start        # Start production server
```

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Packages
- `GET /api/packages` - List packages with filters
- `GET /api/packages/:id` - Get package details
- `POST /api/packages` - Create package (admin)
- `PATCH /api/packages/:id` - Update package (admin)
- `DELETE /api/packages/:id` - Delete package (admin)

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/me` - User's bookings
- `GET /api/bookings` - All bookings (admin)
- `PATCH /api/bookings/:id/status` - Update status (admin)
- `GET /api/bookings/:id/invoice` - Download invoice PDF

### Payments
- `POST /api/payments/checkout` - Create Stripe checkout
- `POST /api/payments/webhook` - Stripe webhook handler

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/:packageId` - Package reviews

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
