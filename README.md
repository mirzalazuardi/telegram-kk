# Telegram Mini App - District Resident Management

A Telegram Mini App for managing district residents with Indonesian Family Card (Kartu Keluarga) system.

## Features

- User management with NIK (Indonesian ID), demographic data, and biological parent relationships
- Address management
- Family Card (Kartu Keluarga) system with family relationships
- Role-based access control (Admin and regular users)
- Each Kartu Keluarga requires at least one member with Telegram account

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, SQLite
- **Frontend**: React, Vite, TypeScript
- **Telegram SDK**: @telegram-apps/sdk
- **Testing**: Jest (backend), Vitest (frontend)
- **Deployment**: Railway (backend), Vercel (frontend)

## Project Structure

```
telegram-kk/
├── packages/
│   ├── backend/     # Express API server
│   ├── frontend/    # React application
│   └── shared/      # Shared types and utilities
```

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### Installation

```bash
# Install dependencies
pnpm install

# Run development servers
pnpm dev

# Run backend only
pnpm dev:backend

# Run frontend only
pnpm dev:frontend
```

### Testing

```bash
# Run all tests
pnpm test

# Run backend tests
pnpm test:backend

# Run frontend tests
pnpm test:frontend
```

### Building

```bash
# Build all packages
pnpm build

# Build backend only
pnpm build:backend

# Build frontend only
pnpm build:frontend
```

## Development

This project follows Test-Driven Development (TDD) principles. Write tests before implementing features.

## License

MIT
