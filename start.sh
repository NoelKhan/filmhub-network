#!/bin/bash

# FilmHub Network - Quick Start Script
# This script helps you get the FilmHub Network platform running quickly

set -e

echo "🎬 FilmHub Network - Quick Start"
echo "================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop first."
    echo ""
    echo "Visit: https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Start infrastructure services
echo "📦 Starting infrastructure services (PostgreSQL, Redis, MongoDB, ElasticSearch)..."
docker-compose -f docker-compose.dev.yml up -d

echo ""
echo "⏳ Waiting for services to be healthy (this may take 30-60 seconds)..."
sleep 10

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL..."
until docker exec filmhub-postgres pg_isready -U filmhub > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo " ✅ PostgreSQL is ready"

# Wait for Redis
echo "Waiting for Redis..."
until docker exec filmhub-redis redis-cli ping > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo " ✅ Redis is ready"

echo ""
echo "🔧 Setting up Prisma..."
cd backend

# Generate Prisma client
echo "Generating Prisma client..."
npx prisma generate

# Run migrations
echo "Running database migrations..."
npx prisma migrate dev --name init

echo ""
echo "✅ Database setup complete!"
echo ""

cd ..

echo "🚀 Starting application services..."
echo ""
echo "You can now start the services manually:"
echo ""
echo "  Terminal 1 - Backend API:"
echo "    cd backend && npm run dev"
echo ""
echo "  Terminal 2 - Web Application:"
echo "    cd web && npm run dev"
echo ""
echo "  Terminal 3 - Mobile Application:"
echo "    cd mobile && npx expo start"
echo ""
echo "Or use the Makefile:"
echo "  make dev"
echo ""
echo "📍 Service URLs:"
echo "  Backend API:     http://localhost:3000"
echo "  API Docs:        http://localhost:3000/api/docs"
echo "  Web App:         http://localhost:3001"
echo "  PostgreSQL:      localhost:5432"
echo "  Redis:           localhost:6379"
echo "  MongoDB:         localhost:27017"
echo "  ElasticSearch:   http://localhost:9200"
echo ""
echo "✅ Setup complete! Happy coding! 🎉"
