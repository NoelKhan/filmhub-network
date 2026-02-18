# FilmHub Network - Comprehensive Documentation

## 🚀 Quick Start

### Prerequisites

- Node.js 18 or higher
- Docker and Docker Compose
- PostgreSQL 15+
- Redis 7+
- (Optional) MongoDB, ElasticSearch

### Using Docker (Recommended)

1. **Clone the repository**

```bash
git clone <repository-url>
cd filmhub-network
```

2. **Set up environment variables**

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your configuration

# Web
cd ../web
cp .env.example .env.local
# Edit .env.local with your configuration

# Mobile
cd ../mobile
cp .env.example .env
# Edit .env with your configuration
```

3. **Start all services**

```bash
cd ..
docker-compose up -d
```

4. **Run database migrations**

```bash
docker-compose exec backend npm run db:migrate
```

5. **Access the application**

- Web App: http://localhost:3002
- Backend API: http://localhost:3000
- API Docs: http://localhost:3000/api/docs
- Mobile: Use Expo Go app with http://localhost:19000

### Manual Setup

#### Backend

```bash
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run db:migrate
npm run db:seed  # Optional: Seed with sample data
npm run dev
```

#### Web

```bash
cd web
npm install
cp .env.example .env.local
# Configure your .env.local file
npm run dev
```

#### Mobile

```bash
cd mobile
npm install
cp .env.example .env
# Configure your .env file
npx expo start
```

## 📱 Platform Features

### Backend (NestJS)

- ✅ RESTful & GraphQL APIs
- ✅ JWT Authentication with Refresh Tokens
- ✅ OAuth 2.0 (Google, LinkedIn, Apple)
- ✅ Role-Based Access Control (RBAC)
- ✅ Real-time WebSocket connections
- ✅ File uploads to S3/CloudFlare
- ✅ Payment processing with Stripe
- ✅ Email notifications (SendGrid)
- ✅ SMS notifications (Twilio)
- ✅ Push notifications (Firebase)
- ✅ Search with ElasticSearch
- ✅ Caching with Redis
- ✅ Rate limiting & throttling
- ✅ Comprehensive error handling
- ✅ API documentation (Swagger)
- ✅ Database migrations (Prisma)

### Web App (Next.js 14)

- ✅ Server-side rendering (SSR)
- ✅ Static generation (SSG)
- ✅ Responsive design (TailwindCSS)
- ✅ Dark mode support
- ✅ Optimistic UI updates
- ✅ Infinite scroll
- ✅ Real-time notifications
- ✅ File upload with preview
- ✅ Video player
- ✅ Chat interface
- ✅ Search & filters
- ✅ SEO optimized
- ✅ Progressive Web App (PWA)

### Mobile App (React Native + Expo)

- ✅ Cross-platform (iOS & Android)
- ✅ Native navigation
- ✅ Camera integration
- ✅ Media library access
- ✅ Push notifications
- ✅ Offline support
- ✅ Biometric authentication
- ✅ Deep linking
- ✅ Video recording
- ✅ QR code scanning

## 🏗️ Architecture

### Technology Stack

**Backend:**
- NestJS - Node.js framework
- Prisma - Database ORM
- PostgreSQL - Primary database
- Redis - Caching & sessions
- MongoDB - Media metadata (optional)
- ElasticSearch - Search engine
- Socket.io - WebSockets
- Bull - Job queues
- GraphQL - Alternative API

**Web:**
- Next.js 14 - React framework
- TypeScript - Type safety
- TailwindCSS - Styling
- Shadcn/ui - Component library
- React Query - Server state
- Zustand - Client state
- Socket.io Client - Real-time

**Mobile:**
- React Native - Cross-platform
- Expo - Development tools
- TypeScript - Type safety
- React Navigation - Routing
- React Query - Server state
- NativeWind - Styling

**Infrastructure:**
- Docker - Containerization
- Nginx - Reverse proxy
- GitHub Actions - CI/CD
- AWS/GCP - Cloud hosting
- CloudFlare - CDN
- Sentry - Error tracking
- Prometheus - Metrics
- Grafana - Monitoring

## 📊 Database Schema

The application uses a comprehensive schema with the following main entities:

### Core Entities

- **Users** - User accounts and authentication
- **UserProfiles** - Extended user information
- **UserRoles** - Role assignments (Actor, Filmmaker, etc.)

### Social Features

- **Posts** - Social feed content
- **Comments** - Post comments
- **Likes** - Post/comment likes
- **Connections** - User connections/follows

### Professional

- **Portfolios** - User portfolios
- **PortfolioItems** - Individual work items
- **Skills** - Skills catalog
- **UserSkills** - User skill assignments
- **Endorsements** - Skill endorsements
- **Recommendations** - Written recommendations

### Projects

- **Projects** - Film projects
- **ProjectMembers** - Team members
- **ProjectRoles** - Role requirements
- **CastingCalls** - Job postings
- **Applications** - Job applications

### Marketplace

- **Listings** - Services/equipment
- **Bookings** - Rental bookings
- **Reviews** - User reviews
- **Transactions** - Payments

### Messaging

- **Conversations** - Chat threads
- **Messages** - Individual messages
- **Notifications** - User notifications

## 🔒 Security Features

1. **Authentication**

   - JWT with refresh tokens
   - OAuth 2.0 providers
   - Two-factor authentication
   - Session management
   - Device tracking

2. **Authorization**

   - Role-based access control
   - Resource ownership checks
   - Permission system
   - API key management

3. **Data Protection**

   - Encryption at rest (AES-256)
   - Encryption in transit (TLS 1.3)
   - Password hashing (bcrypt)
   - Input sanitization
   - SQL injection prevention
   - XSS protection
   - CSRF protection

4. **API Security**

   - Rate limiting
   - Request throttling
   - CORS configuration
   - Security headers (Helmet)
   - Request validation

## 🚀 Deployment

### Production Deployment

1. **Build Docker images**

```bash
docker-compose -f docker-compose.prod.yml build
```

2. **Push to registry**

```bash
docker-compose -f docker-compose.prod.yml push
```

3. **Deploy to cloud**

```bash
# AWS ECS, Google Cloud Run, or Kubernetes
kubectl apply -f k8s/
```

### Environment Variables

Ensure all required environment variables are set:

- Database credentials
- API keys (Stripe, SendGrid, etc.)
- OAuth client credentials
- AWS/Storage credentials
- Secret keys

### Database Migrations

```bash
# Production migrations
npm run db:migrate:prod
```

### Health Checks

- `/health` - Application health
- `/health/db` - Database connection
- `/health/redis` - Redis connection

## 📈 Monitoring

### Application Metrics

- Request count & latency
- Error rates
- Database queries
- Cache hit rates
- WebSocket connections
- Queue jobs

### Business Metrics

- User registrations
- Active users
- Posts created
- Bookings made
- Revenue

### Logging

- Application logs (Winston)
- Access logs (Nginx)
- Error tracking (Sentry)
- Log aggregation (ELK Stack)

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test                # Unit tests
npm run test:e2e       # E2E tests
npm run test:cov       # Coverage

# Web tests
cd web
npm test               # Component tests
npm run test:e2e       # E2E tests (Playwright)

# Mobile tests
cd mobile
npm test               # Unit tests
npm run test:e2e       # E2E tests (Detox)
```

## 📝 API Documentation

Full API documentation is available at `/api/docs` when running the backend.

### Key Endpoints

**Authentication:**
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `GET /api/v1/auth/google`

**Users:**
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- `GET /api/v1/users/:id`

**Social:**
- `GET /api/v1/posts`
- `POST /api/v1/posts`
- `POST /api/v1/connections/:userId`

**Marketplace:**
- `GET /api/v1/marketplace/listings`
- `POST /api/v1/marketplace/listings/:id/book`

**Projects:**
- `GET /api/v1/projects`
- `POST /api/v1/projects/:id/casting-calls`

## 🤝 Contributing

This is a proprietary project. For collaboration inquiries, please contact the project owner.

## 📄 License

Proprietary - All rights reserved

## 💬 Support

For support, email support@filmhub-network.com

---

**Built for the film industry with ❤️**
