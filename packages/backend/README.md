# Backend API - Telegram Mini App

Backend server for the District Resident Management System with Kartu Keluarga (Family Card) support.

## Features

- ✅ Telegram Mini App authentication
- ✅ JWT-based authorization
- ✅ Multi-database support (SQLite & PostgreSQL/Neon)
- ✅ Role-based access control (Admin & Regular users)
- ✅ Family card management with relationship tracking
- ✅ NIK validation (required for 16+ years old)
- ✅ Telegram ID validation (each KK must have at least one member with Telegram)

## Tech Stack

- Node.js + Express + TypeScript
- SQLite (development) / PostgreSQL (production)
- JWT authentication
- Jest for testing

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### Installation

```bash
# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Edit .env and configure:
# - TELEGRAM_BOT_TOKEN (get from @BotFather)
# - ADMIN_TELEGRAM_IDS (your Telegram user ID)
# - JWT_SECRET (random secret key)
```

### Running

```bash
# Development mode (with hot reload)
pnpm dev

# Production mode
pnpm build
pnpm start

# Run tests
pnpm test

# Run migrations
pnpm migrate
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/telegram` | Authenticate with Telegram initData |
| GET | `/api/auth/me` | Get current user info |

### Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/users` | Admin | Create user |
| GET | `/api/users` | Admin | List all users |
| GET | `/api/users/:id` | Auth | Get user by ID |
| PUT | `/api/users/:id` | Self/Admin | Update user |
| DELETE | `/api/users/:id` | Admin | Delete user |
| GET | `/api/users/search?q=keyword` | Auth | Search users |

### Addresses

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/addresses` | Auth | Create address |
| GET | `/api/addresses` | Auth | List addresses |
| GET | `/api/addresses/:id` | Auth | Get address |
| PUT | `/api/addresses/:id` | Auth | Update address |
| DELETE | `/api/addresses/:id` | Admin | Delete address |
| GET | `/api/addresses/search?q=keyword` | Auth | Search addresses |

### Family Cards

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/family-cards` | Auth | Create family card |
| GET | `/api/family-cards` | Auth | List user's cards (admin sees all) |
| GET | `/api/family-cards/:id` | Auth | Get card with members |
| PUT | `/api/family-cards/:id` | Member/Admin | Update card |
| DELETE | `/api/family-cards/:id` | Admin | Delete card |
| GET | `/api/family-cards/by-address/:addressId` | Auth | Get cards by address |

### Family Members

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/family-cards/:id/members` | Member/Admin | Add member |
| GET | `/api/family-cards/:id/members` | Member/Admin | List members |
| PUT | `/api/family-cards/:id/members/:memberId` | Member/Admin | Update member |
| DELETE | `/api/family-cards/:id/members/:memberId` | Member/Admin | Remove member* |
| POST | `/api/family-cards/:id/members/reorder` | Member/Admin | Reorder members |

*Cannot remove last member with telegram_id

## Authorization

### Admin
- Can perform all operations
- Identified by Telegram ID in `ADMIN_TELEGRAM_IDS` env variable

### Regular User
- Can view/update own data
- Can manage family cards they belong to (if they have telegram_id)
- Cannot delete users or family cards

### Family Card Management
- Only members with telegram_id can manage their family card
- Each family card must have at least one member with telegram_id

## Business Rules

1. **NIK Requirement**: Users 16+ years old must have NIK
2. **Telegram ID**: Not required (children may not have Telegram)
3. **Family Card Constraint**: Must have at least one member with telegram_id
4. **Deletion Protection**: Cannot remove last member with telegram_id

## Database

### SQLite (Development)
Default configuration for local development.

### PostgreSQL/Neon (Production)
Set `DATABASE_TYPE=postgres` and `DATABASE_URL` in .env:

```env
DATABASE_TYPE=postgres
DATABASE_URL=postgres://user:password@host.neon.tech/dbname?sslmode=require
```

## Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

## Deployment

### Railway

1. Connect GitHub repository
2. Set environment variables:
   - `DATABASE_TYPE=sqlite` or `postgres`
   - `DATABASE_URL` (if using PostgreSQL)
   - `JWT_SECRET`
   - `TELEGRAM_BOT_TOKEN`
   - `ADMIN_TELEGRAM_IDS`
   - `CORS_ORIGIN`
3. Deploy!

### Vercel/Other Serverless

Configure build and start commands:
- Build: `pnpm build`
- Start: `pnpm start`

## Project Structure

```
src/
├── config/          # Database and environment configuration
├── controllers/     # Route handlers
├── middlewares/     # Auth and other middleware
├── models/          # Database models
├── routes/          # API routes
├── utils/           # Helper utilities
├── database/        # Migrations
└── index.ts         # Main application
```

## License

MIT
