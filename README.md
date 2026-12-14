# Fantasy Quest Board

## Project Team

**Team name:** QuestKeepers

- Timur Karimov
- Aum Mistry
- MacKinley Wanless

## Project General Description

Fantasy Quest Board aims to help adventurers discover quests and organize their adventures in a fantasy world. Users will be able to browse available quests, maintain a personal quest log, and track their progress.

## High-Level User Stories

- As an adventurer, I want to browse quests and see their descriptions, difficulty levels, and rewards, so that I can choose adventures that interest me.

- As an adventurer, I want to sign in and save accepted quests to my personal quest log, so that I can return to my quests later.

- As an adventurer, I want to update the status of my accepted quests, so that I can track my progress and completed adventures.

## Local Setup

### Prerequisites

- Node.js 24
- npm
- Docker with Docker Compose
- Access to the team's Clerk application

### 1. Environment Variables

Copy the `.env.example` files into `.env` files for both applications.

PowerShell:

```powershell
Copy-Item apps/frontend/.env.example apps/frontend/.env
Copy-Item apps/backend/.env.example apps/backend/.env
```

#### Frontend

File: `apps/frontend/.env`

```env
VITE_API_BASE_URL=
VITE_CLERK_PUBLISHABLE_KEY=your_publishable_key
```

Leave `VITE_API_BASE_URL` empty for local development to use the Vite proxy.

#### Backend

File: `apps/backend/.env`

```env
DATABASE_URL="postgresql://postgres:password@localhost:5433/questboard_dev?schema=public"
FRONTEND_URL="http://localhost:5173"
CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key
```

The frontend and backend must use keys from the same Clerk application.

Never commit `.env` files or secret keys to GitHub.

### 2. Database and Dependencies

From the project root, start PostgreSQL and install dependencies:

```sh
docker compose up -d --wait postgres
npm ci --include=dev
```

The local PostgreSQL database uses port `5433`, database name `questboard_dev`, and the `public` schema.

### 3. Database Migrations and Seeding

```sh
cd apps/backend
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

On an empty database, the seed adds 45 adventurers. Running it again does not create duplicate adventurers.

### 4. Run the Application

Return to the project root:

```sh
cd ../..
npm run dev
```

Frontend:

http://localhost:5173

Backend:

http://localhost:3000

### 5. Authentication

The application uses Clerk for user authentication.

Users can:

- Register a new account.
- Sign in and sign out.
- Continue as a guest.
- Access their account through the navigation bar.

Clerk manages authentication, while PostgreSQL stores application-specific user data.

A database user record is created automatically when an authenticated user makes their first request to an endpoint protected by `requireAppUser`.

### 6. Shared Authentication Infrastructure

Frontend authentication is configured through `ClerkProvider`.

The shared `useAuthenticatedFetch` hook sends authenticated requests to the backend using Clerk session tokens.

The backend uses `clerkMiddleware` to authenticate requests and `requireAppUser` to protect endpoints and synchronize users with the application database.

These shared components should be reused when implementing user-specific features.

### 7. Verify the Application

Public endpoints:

- `GET /health`
- `GET /api/adventurers`
- `GET /api/quests`
- `GET /api/v1/assignments`

Authenticated endpoint:

- `GET /api/users/me`

The authenticated endpoint returns `401 Unauthorized` without a valid session and returns the current user's ID when authenticated.

### 8. Database Management

To inspect the local database using Prisma Studio:

```sh
cd apps/backend
npx prisma studio
```

Open:

http://localhost:5555