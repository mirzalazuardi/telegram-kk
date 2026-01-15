# Telegram Mini App: District Resident Management System

A Telegram Mini App for managing district residents with Indonesian Family Card (Kartu Keluarga) system, featuring role-based access control and family relationship management.

## Features

- 🏠 **Family Card Management** - Manage Indonesian Kartu Keluarga with family members
- 👥 **User Management** - Store resident data with NIK, demographic information
- 📍 **Address Management** - Hierarchical address system (Province → City → District → Sub-district → RT/RW)
- 🔐 **Role-Based Access** - Admin and regular user roles with different permissions
- 👨‍👩‍👧‍👦 **Family Relationships** - Track biological parents and family relationships
- 📱 **Telegram Integration** - Seamless authentication via Telegram WebApp

## Tech Stack

### Backend
- **Runtime**: Node.js + Express + TypeScript
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: Telegram WebApp + JWT
- **Testing**: Jest

### Frontend
- **Framework**: React + Vite + TypeScript
- **Routing**: React Router
- **Styling**: Tailwind CSS
- **Telegram SDK**: @telegram-apps/sdk
- **Testing**: Vitest

### Shared
- **Types**: Shared TypeScript types across frontend and backend
- **Validation**: Zod schemas

## Project Structure

```
telegram-kk/
├── package.json              # Root workspace config
├── pnpm-workspace.yaml       # PNPM workspace definition
├── packages/
│   ├── backend/              # Express API server
│   │   ├── src/
│   │   │   ├── config/       # Database & environment config
│   │   │   ├── models/       # Database models
│   │   │   ├── controllers/  # Route controllers
│   │   │   ├── middlewares/  # Auth & validation middleware
│   │   │   ├── routes/       # API routes
│   │   │   ├── services/     # Business logic
│   │   │   ├── validators/   # Request validators
│   │   │   ├── utils/        # Utility functions
│   │   │   └── database/     # Migrations & schema
│   │   └── tests/            # Backend tests
│   ├── frontend/             # React web app
│   │   ├── src/
│   │   │   ├── components/   # React components
│   │   │   ├── pages/        # Page components
│   │   │   ├── contexts/     # React contexts
│   │   │   ├── services/     # API services
│   │   │   └── hooks/        # Custom hooks
│   │   └── tests/            # Frontend tests
│   └── shared/               # Shared types & constants
│       └── src/
│           ├── types/        # TypeScript interfaces
│           └── constants/    # Shared constants
└── README.md
```

## Prerequisites

- **Node.js** v18 or higher
- **pnpm** v8 or higher
- **Telegram Bot** (create via [@BotFather](https://t.me/botfather))

### Install pnpm

```bash
npm install -g pnpm
```

## Getting Started

### 1. Clone and Install

```bash
cd /Users/hermawan/dev/js/fl/telegram-kk
pnpm install
```

### 2. Configure Backend Environment

Create `packages/backend/.env`:

```bash
cd packages/backend
cat > .env << 'EOF'
# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration
DATABASE_TYPE=sqlite
DATABASE_PATH=./data/database.sqlite

# For PostgreSQL (production):
# DATABASE_TYPE=postgres
# DATABASE_URL=postgresql://user:password@localhost:5432/telegram_kk

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Telegram Bot
TELEGRAM_BOT_TOKEN=your-telegram-bot-token-from-botfather

# Admin Users (comma-separated Telegram IDs)
ADMIN_TELEGRAM_IDS=123456789,987654321

# CORS
CORS_ORIGIN=http://localhost:5173
EOF
```

**Important**: Replace the placeholder values:
- `JWT_SECRET`: Generate a random secret key
- `TELEGRAM_BOT_TOKEN`: Get from [@BotFather](https://t.me/botfather)
- `ADMIN_TELEGRAM_IDS`: Your Telegram user ID (get from [@userinfobot](https://t.me/userinfobot))

### 3. Configure Frontend Environment

Create `packages/frontend/.env`:

```bash
cd ../frontend
cat > .env << 'EOF'
# API Configuration
VITE_API_URL=http://localhost:3000

# Telegram Bot
VITE_TELEGRAM_BOT_USERNAME=your_bot_username
EOF
```

### 4. Initialize Database

```bash
cd ../backend
npm run migrate
```

This will create the SQLite database and run all migrations.

### 5. Run Development Servers

**Terminal 1 - Backend:**
```bash
cd packages/backend
npm run dev
```

Backend will start on http://localhost:3000

**Terminal 2 - Frontend:**
```bash
cd packages/frontend
npm run dev
```

Frontend will start on http://localhost:5173

## Building for Production

### Build All Packages

```bash
# From project root
pnpm build
```

### Build Individual Packages

```bash
# Backend
cd packages/backend
npm run build
npm start

# Frontend
cd packages/frontend
npm run build
npm run preview
```

## Testing

### Backend Tests

```bash
cd packages/backend
npm test                # Run all tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report
```

### Frontend Tests

```bash
cd packages/frontend
npm test                # Run all tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report
```

## Deployment

### Backend - Railway

1. Create a new project on [Railway](https://railway.app)
2. Connect your GitHub repository
3. Set environment variables in Railway dashboard
4. Deploy from `packages/backend`

**Railway Configuration:**
- Build command: `cd packages/backend && npm install && npm run build`
- Start command: `cd packages/backend && npm start`
- Root directory: `/`

### Frontend - Vercel

1. Create a new project on [Vercel](https://vercel.com)
2. Connect your GitHub repository
3. Configure build settings:
   - Framework Preset: Vite
   - Root Directory: `packages/frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Set environment variables

## Telegram Bot Setup

### 1. Create Bot

1. Open [@BotFather](https://t.me/botfather) in Telegram
2. Send `/newbot` and follow instructions
3. Save the bot token

### 2. Configure Menu Button

```
/setmenubutton
@your_bot_username
Mini App
https://your-frontend-url.vercel.app
```

### 3. Set Bot Description

```
/setdescription
@your_bot_username
Sistem Manajemen Kartu Keluarga - Kelola data penduduk dan kartu keluarga dengan mudah
```

### 4. Test in Telegram

1. Open your bot in Telegram
2. Click the menu button (bottom-left)
3. The Mini App will launch

## Development with Telegram

To test Telegram integration locally, you need to expose your local server:

### Option 1: ngrok

```bash
# Install ngrok
npm install -g ngrok

# Terminal 1 - Expose backend
ngrok http 3000

# Terminal 2 - Expose frontend
ngrok http 5173
```

Update your bot's menu button URL to the ngrok frontend URL.

### Option 2: Cloudflare Tunnel

```bash
# Install cloudflared
brew install cloudflare/cloudflare/cloudflared

# Tunnel frontend
cloudflared tunnel --url http://localhost:5173
```

## API Documentation

### Authentication

All API requests (except `/api/auth/telegram`) require JWT token in Authorization header:

```
Authorization: Bearer <token>
```

### Endpoints

#### Auth
- `POST /api/auth/telegram` - Authenticate with Telegram initData
- `GET /api/auth/me` - Get current user

#### Users
- `POST /api/users` - Create user (admin)
- `GET /api/users` - List users
- `GET /api/users/:id` - Get user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin)

#### Addresses
- `POST /api/addresses` - Create address
- `GET /api/addresses` - List addresses
- `GET /api/addresses/:id` - Get address
- `PUT /api/addresses/:id` - Update address
- `DELETE /api/addresses/:id` - Delete address (admin)

#### Family Cards
- `POST /api/family-cards` - Create family card
- `GET /api/family-cards` - List family cards (filtered by access)
- `GET /api/family-cards/:id` - Get family card details
- `PUT /api/family-cards/:id` - Update family card
- `DELETE /api/family-cards/:id` - Delete family card (admin)

#### Family Members
- `POST /api/family-cards/:id/members` - Add member
- `GET /api/family-cards/:id/members` - List members
- `PUT /api/family-cards/:id/members/:memberId` - Update member
- `DELETE /api/family-cards/:id/members/:memberId` - Remove member

## Business Rules

### NIK (National ID) Requirement
- Required for users 16 years or older
- Calculated based on date of birth
- 16 digits

### Family Card (Kartu Keluarga) Rules
1. **Minimum one Telegram member**: Each family card must have at least one member with a Telegram account
2. **Cannot remove last Telegram member**: The last member with Telegram ID cannot be removed
3. **Access control**: Any member with Telegram ID can manage the entire family card
4. **Admin override**: Admins have full access to all family cards

### Relationship Types
- `ayah` - Father
- `ibu` - Mother
- `anak` - Child
- `mertua` - In-law
- `saudara` - Sibling

### Blood Types
- A+, A-, B+, B-, AB+, AB-, O+, O-

## Authorization Matrix

| Action | Admin | KK Member with Telegram | Other User |
|--------|-------|-------------------------|------------|
| View own data | ✓ | ✓ | ✓ |
| Edit own data | ✓ | ✓ | ✓ |
| View KK | ✓ | ✓ | ✗ |
| Edit KK | ✓ | ✓ | ✗ |
| Delete KK | ✓ | ✗ | ✗ |
| Delete member | ✓ | ✓* | ✗ |

*Cannot delete last member with telegram_id

## Database Schema

### Users
- Basic info: NIK, name, phone, telegram_id
- Demographics: tempat_lahir, tanggal_lahir, golongan_darah
- Relationships: ayah_kandung_id, ibu_kandung_id

### Addresses
- Hierarchical: province → city → district → sub_district
- Local: RT/RW, street_address, postal_code
- Unique constraint on address components

### Family Cards
- nomor_kk (16 digits)
- address_id (FK)
- head_of_family_id (FK, optional)
- created_by (telegram_id)

### Family Members
- family_card_id (FK)
- user_id (FK)
- relationship_type
- relationship_subtype
- order_index
- Unique constraint: (family_card_id, user_id)

## Troubleshooting

### Database Issues

**Reset database:**
```bash
cd packages/backend
rm -rf data/database.sqlite
npm run migrate
```

### Build Issues

**Clear dependencies and rebuild:**
```bash
# From project root
rm -rf node_modules packages/*/node_modules
pnpm install
pnpm build
```

### Telegram Authentication Issues

1. Verify `TELEGRAM_BOT_TOKEN` is correct
2. Check that bot is active (send `/start` in Telegram)
3. Ensure frontend URL matches bot menu button configuration
4. Check browser console for Telegram SDK errors

## Contributing

1. Follow TDD approach - write tests first
2. Use TypeScript strict mode
3. Follow existing code patterns
4. Commit after each completed task
5. Write descriptive commit messages

## License

MIT

## Support

For issues or questions, please create an issue in the GitHub repository.
