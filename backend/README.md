# FilmHub Network Backend

## Installation

```bash
npm install
```

## Database Setup

1. Make sure PostgreSQL is running
2. Copy `.env.example` to `.env` and configure your database connection
3. Run migrations:

```bash
npm run db:migrate
```

4. (Optional) Seed the database:

```bash
npm run db:seed
```

## Development

```bash
npm run dev
```

The API will be available at `http://localhost:3000/api/v1`

API documentation: `http://localhost:3000/api/docs`

## Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Production

```bash
npm run build
npm run start:prod
```

## API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh token
- `GET /api/v1/auth/google` - Google OAuth
- `GET /api/v1/auth/linkedin` - LinkedIn OAuth

### Users

- `GET /api/v1/users/me` - Get current user
- `PATCH /api/v1/users/me` - Update current user
- `GET /api/v1/users/:id` - Get user by ID

### Profiles

- `GET /api/v1/profiles/:userId` - Get user profile
- `PATCH /api/v1/profiles/:userId` - Update profile
- `POST /api/v1/profiles/portfolio` - Add portfolio item

### Posts

- `GET /api/v1/posts` - Get feed
- `POST /api/v1/posts` - Create post
- `GET /api/v1/posts/:id` - Get post
- `PATCH /api/v1/posts/:id` - Update post
- `DELETE /api/v1/posts/:id` - Delete post
- `POST /api/v1/posts/:id/like` - Like post
- `POST /api/v1/posts/:id/comment` - Comment on post

### Connections

- `GET /api/v1/connections` - Get connections
- `POST /api/v1/connections/:userId` - Send connection request
- `PATCH /api/v1/connections/:id` - Accept/reject request
- `DELETE /api/v1/connections/:id` - Remove connection

### Projects

- `GET /api/v1/projects` - List projects
- `POST /api/v1/projects` - Create project
- `GET /api/v1/projects/:id` - Get project
- `PATCH /api/v1/projects/:id` - Update project
- `POST /api/v1/projects/:id/members` - Add member
- `POST /api/v1/projects/:id/casting-calls` - Create casting call

### Marketplace

- `GET /api/v1/marketplace/listings` - Search listings
- `POST /api/v1/marketplace/listings` - Create listing
- `GET /api/v1/marketplace/listings/:id` - Get listing
- `POST /api/v1/marketplace/listings/:id/book` - Book listing
- `GET /api/v1/marketplace/bookings` - My bookings
- `POST /api/v1/marketplace/reviews` - Leave review

### Messages

- `GET /api/v1/messages/conversations` - Get conversations
- `POST /api/v1/messages/conversations` - Create conversation
- `GET /api/v1/messages/:conversationId` - Get messages
- `POST /api/v1/messages/:conversationId` - Send message

### Notifications

- `GET /api/v1/notifications` - Get notifications
- `PATCH /api/v1/notifications/:id/read` - Mark as read
- `PATCH /api/v1/notifications/read-all` - Mark all as read

For full API documentation, visit `/api/docs` when the server is running.
