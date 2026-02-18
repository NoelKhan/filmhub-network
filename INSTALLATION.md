# FilmHub Network - Installation & Setup Instructions

## 🚀 Complete Installation Guide

Follow these steps to get FilmHub Network running on your local machine.

### Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher)

   ```bash
   node --version  # Should be v18.x or higher
   ```

2. **npm** or **yarn**

   ```bash
   npm --version
   ```

3. **Docker Desktop** (Recommended for easiest setup)

   - Download from: https://www.docker.com/products/docker-desktop
   - Ensure Docker is running

4. **Git**

   ```bash
   git --version
   ```

5. **PostgreSQL** (if not using Docker)

   - Download from: https://www.postgresql.org/download/

6. **Redis** (if not using Docker)

   - Download from: https://redis.io/download

---

## 🐳 Option 1: Docker Setup (RECOMMENDED)

This is the easiest way to get everything running quickly.

### Step 1: Clone the Repository

```bash
cd ~/Downloads/Self-made
cd filmhub-network
```

### Step 2: Set Up Environment Variables

#### Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and update at minimum:

```env
JWT_SECRET=your-super-secret-jwt-key-CHANGE-THIS
JWT_REFRESH_SECRET=your-super-secret-refresh-key-CHANGE-THIS
SESSION_SECRET=your-session-secret-CHANGE-THIS
```

#### Web

```bash
cd ../web
cp .env.example .env.local
```

Edit `web/.env.local`:

```env
NEXTAUTH_SECRET=your-nextauth-secret-CHANGE-THIS
```

#### Mobile

```bash
cd ../mobile
cp .env.example .env
# No changes needed for local development
```

### Step 3: Start Docker Containers

```bash
cd ..  # Back to filmhub-network root
docker-compose up -d
```

This will start:

- PostgreSQL database (port 5432)
- Redis (port 6379)
- MongoDB (port 27017)
- ElasticSearch (port 9200)
- Backend API (port 3000, 3001)
- Web App (port 3002)
- Nginx (port 80)

### Step 4: Run Database Migrations

```bash
docker-compose exec backend npm run db:migrate
```

### Step 5: (Optional) Seed Database

```bash
docker-compose exec backend npm run db:seed
```

### Step 6: Access the Application

- **Web App:** http://localhost:3002
- **Backend API:** http://localhost:3000
- **API Documentation:** http://localhost:3000/api/docs

---

## 💻 Option 2: Manual Setup

If you prefer not to use Docker, follow these steps.

### Step 1: Install Dependencies

#### Backend

```bash
cd backend
npm install
```

#### Web

```bash
cd ../web
npm install
```

#### Mobile

```bash
cd ../mobile
npm install
```

### Step 2: Start PostgreSQL

#### macOS (using Homebrew)

```bash
brew install postgresql@15
brew services start postgresql@15
createdb filmhub_network
```

#### Linux

```bash
sudo apt-get install postgresql-15
sudo systemctl start postgresql
sudo -u postgres createdb filmhub_network
sudo -u postgres createuser filmhub
```

### Step 3: Start Redis

#### macOS

```bash
brew install redis
brew services start redis
```

#### Linux

```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

### Step 4: Configure Environment Variables

#### Backend (.env)

```bash
cd backend
cp .env.example .env
```

Update `backend/.env`:

```env
DATABASE_URL="postgresql://filmhub:filmhub_password@localhost:5432/filmhub_network?schema=public"
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-CHANGE-THIS
JWT_REFRESH_SECRET=your-super-secret-refresh-key-CHANGE-THIS
SESSION_SECRET=your-session-secret-CHANGE-THIS
```

#### Web (.env.local)

```bash
cd ../web
cp .env.example .env.local
```

Update `web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:3001
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=your-nextauth-secret-CHANGE-THIS
```

### Step 5: Run Database Migrations

```bash
cd backend
npm run db:migrate
```

### Step 6: Start All Services

Open **3 separate terminal windows**:

#### Terminal 1 - Backend

```bash
cd backend
npm run dev
```

#### Terminal 2 - Web

```bash
cd web
npm run dev
```

#### Terminal 3 - Mobile (optional)

```bash
cd mobile
npx expo start
```

### Step 7: Access the Application

- **Web App:** http://localhost:3001
- **Backend API:** http://localhost:3000
- **API Docs:** http://localhost:3000/api/docs
- **Mobile:** Scan QR code in Expo Go app

---

## 📱 Mobile App Setup

### iOS (macOS only)

1. Install Xcode from App Store
2. Install Expo Go on your iPhone from App Store
3. Start the mobile dev server:

   ```bash
   cd mobile
   npx expo start
   ```

4. Scan QR code with iPhone camera
5. App will open in Expo Go

### Android

1. Install Android Studio
2. Install Expo Go on your Android device from Play Store
3. Start the mobile dev server:

   ```bash
   cd mobile
   npx expo start
   ```

4. Scan QR code with Expo Go app
5. App will open

---

## 🔧 Configuration

### Required API Keys (Optional for local development)

For full functionality, you'll need to configure:

1. **Stripe** (Payments)

   - Get keys from: https://stripe.com
   - Add to `backend/.env` and `web/.env.local`

2. **SendGrid** (Emails)

   - Get API key from: https://sendgrid.com
   - Add to `backend/.env`

3. **AWS S3** (File Storage)

   - Create bucket in AWS
   - Add credentials to `backend/.env`

4. **Firebase** (Push Notifications)

   - Create project: https://console.firebase.google.com
   - Download service account JSON
   - Add credentials to `backend/.env`

5. **OAuth Providers**

   - **Google:** https://console.cloud.google.com
   - **LinkedIn:** https://www.linkedin.com/developers
   - Add client IDs and secrets to `backend/.env`

---

## ✅ Verify Installation

### 1. Check Backend

```bash
curl http://localhost:3000/health
# Should return: {"status":"ok"}
```

### 2. Check Database

```bash
docker-compose exec backend npm run db:studio
# Opens Prisma Studio at http://localhost:5555
```

### 3. Check Web App

Visit http://localhost:3002 - you should see the landing page

### 4. Check API Docs

Visit http://localhost:3000/api/docs - you should see Swagger UI

---

## 🐛 Troubleshooting

### Port Already in Use

If you see "port already in use" errors:

```bash
# Find and kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use different ports in .env files
```

### Database Connection Error

```bash
# Check if PostgreSQL is running
docker-compose ps
# or
brew services list | grep postgresql
```

### Migration Errors

```bash
# Reset database (CAUTION: Deletes all data)
cd backend
npx prisma migrate reset

# Then run migrations again
npm run db:migrate
```

### Docker Issues

```bash
# Stop all containers
docker-compose down

# Remove volumes (CAUTION: Deletes all data)
docker-compose down -v

# Rebuild and restart
docker-compose up -d --build
```

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
cd backend
rm -rf node_modules package-lock.json
npm install

# Do the same for web and mobile
```

---

## 📚 Next Steps

1. **Read the Documentation**

   - [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Complete project overview
   - [ARCHITECTURE.md](ARCHITECTURE.md) - Technical architecture
   - [GETTING_STARTED.md](GETTING_STARTED.md) - Usage guide

2. **Explore the API**

   - Visit http://localhost:3000/api/docs
   - Try out the endpoints
   - Create a test user

3. **Start Development**

   - Modify code in `backend/src/`
   - Changes will hot-reload
   - Check logs for errors

4. **Run Tests**

   ```bash
   cd backend
   npm test
   ```

---

## 🆘 Getting Help

If you encounter issues:

1. Check the logs:

   ```bash
   # Docker logs
   docker-compose logs -f backend
   
   # Or if running manually, check terminal output
   ```

2. Verify environment variables are set correctly

3. Ensure all prerequisites are installed and running

4. Check the troubleshooting section above

5. Search existing GitHub issues

---

## 🎉 Success!

If everything is working, you should see:

- ✅ Backend API running on port 3000
- ✅ Web app running on port 3002
- ✅ Database connected
- ✅ Redis connected
- ✅ API documentation accessible
- ✅ Mobile app (if testing)

You're ready to start developing! 🚀
