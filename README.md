# Moon

A RESTful Notes API built with [Elysia](https://elysiajs.com/) on the [Bun](https://bun.sh/) runtime, using SQLite for storage and JWT for authentication.

## Tech Stack

- **Runtime**: Bun
- **Framework**: Elysia
- **Database**: SQLite via [Drizzle ORM](https://orm.drizzle.team/)
- **Auth**: JWT (bearer token + HTTP-only cookies)
- **Logging**: Pino with pino-pretty
- **Observability**: OpenTelemetry
- **Linting/Formatting**: Biome
- **Docs**: Auto-generated OpenAPI

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed

### Installation

```bash
bun install
```

### Environment Variables

Create a `.env` file in the project root:

```
DB_FILE_NAME=notes.sqlite
JWT_SECRET=your-secret-key
```

### Database Setup

Push the schema to your SQLite database:

```bash
bun run db:push
```

### Running

Start the development server (with hot reload):

```bash
bun run dev
```

The server will be available at `http://localhost:3000`.

## API

All routes are prefixed with `/api`. OpenAPI docs are auto-generated and available at `/api/openapi`.

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/sign-up` | Register a new user (name, email, password) |
| POST | `/api/auth/sign-in` | Sign in with email and password |

### Notes (requires Bearer token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/note/create` | Create a new note |
| GET | `/api/note/all` | List notes (paginated via `page` and `limit` query params) |
| GET | `/api/note/:id` | Get a note by ID |
| PATCH | `/api/note/:id` | Update a note's title and/or content |
| DELETE | `/api/note/:id` | Delete a note |

## Project Structure

```
src/
├── index.ts            # App entrypoint
├── db/
│   ├── index.ts        # Database connection
│   ├── schema.ts       # Drizzle table definitions (users, notes)
│   ├── model.ts        # DB model helpers
│   └── utils.ts        # DB utilities
├── modules/
│   ├── auth/           # Auth module (sign-up, sign-in)
│   ├── note/           # Notes CRUD module
│   └── otel/           # OpenTelemetry setup
├── plugins/
│   ├── auth.ts         # Bearer auth macro
│   ├── jwt.ts          # JWT plugin config
│   └── logger.ts       # Pino logger plugin
└── services/
    └── logger.ts       # Pino logger instance
```

## Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `bun run dev` | Start dev server with file watching |
| `db:push` | `bun run db:push` | Push Drizzle schema to the database |
| `db:studio` | `bun run db:studio` | Open Drizzle Studio for DB browsing |
| `check` | `bun run check` | Run Biome linting and formatting |
