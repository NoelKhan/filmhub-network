.PHONY: help install start stop restart logs clean test migrate seed build deploy

help:
	@echo "FilmHub Network - Development Commands"
	@echo ""
	@echo "Setup:"
	@echo "  make install     - Install all dependencies"
	@echo "  make setup       - Setup environment files"
	@echo ""
	@echo "Development:"
	@echo "  make start       - Start all services with Docker"
	@echo "  make stop        - Stop all services"
	@echo "  make restart     - Restart all services"
	@echo "  make logs        - View logs"
	@echo ""
	@echo "Database:"
	@echo "  make migrate     - Run database migrations"
	@echo "  make seed        - Seed database with sample data"
	@echo "  make db-reset    - Reset database (CAUTION)"
	@echo "  make db-studio   - Open Prisma Studio"
	@echo ""
	@echo "Testing:"
	@echo "  make test        - Run all tests"
	@echo "  make test-backend - Run backend tests"
	@echo "  make test-web    - Run web tests"
	@echo ""
	@echo "Build:"
	@echo "  make build       - Build all services"
	@echo "  make build-prod  - Build for production"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean       - Remove node_modules and build files"
	@echo "  make clean-all   - Remove everything including Docker volumes"

install:
	@echo "Installing backend dependencies..."
	cd backend && npm install
	@echo "Installing web dependencies..."
	cd web && npm install
	@echo "Installing mobile dependencies..."
	cd mobile && npm install
	@echo "✅ All dependencies installed"

setup:
	@echo "Setting up environment files..."
	cd backend && [ -f .env ] || cp .env.example .env
	cd web && [ -f .env.local ] || cp .env.example .env.local
	cd mobile && [ -f .env ] || cp .env.example .env
	@echo "✅ Environment files created. Please update them with your values."

start:
	@echo "Starting all services..."
	docker-compose up -d
	@echo "✅ Services started"
	@echo "Web: http://localhost:3002"
	@echo "API: http://localhost:3000"
	@echo "Docs: http://localhost:3000/api/docs"

stop:
	@echo "Stopping all services..."
	docker-compose down
	@echo "✅ Services stopped"

restart:
	@echo "Restarting services..."
	docker-compose restart
	@echo "✅ Services restarted"

logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-web:
	docker-compose logs -f web

migrate:
	@echo "Running database migrations..."
	docker-compose exec backend npm run db:migrate
	@echo "✅ Migrations completed"

seed:
	@echo "Seeding database..."
	docker-compose exec backend npm run db:seed
	@echo "✅ Database seeded"

db-reset:
	@echo "⚠️  WARNING: This will delete all data!"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker-compose exec backend npx prisma migrate reset --force; \
		echo "✅ Database reset"; \
	fi

db-studio:
	@echo "Opening Prisma Studio..."
	cd backend && npx prisma studio

test:
	@echo "Running all tests..."
	cd backend && npm test
	cd web && npm test
	@echo "✅ Tests completed"

test-backend:
	@echo "Running backend tests..."
	cd backend && npm test

test-web:
	@echo "Running web tests..."
	cd web && npm test

test-coverage:
	@echo "Running tests with coverage..."
	cd backend && npm run test:cov

build:
	@echo "Building all services..."
	cd backend && npm run build
	cd web && npm run build
	@echo "✅ Build completed"

build-prod:
	@echo "Building for production..."
	docker-compose -f docker-compose.prod.yml build
	@echo "✅ Production build completed"

dev-backend:
	cd backend && npm run dev

dev-web:
	cd web && npm run dev

dev-mobile:
	cd mobile && npx expo start

clean:
	@echo "Cleaning build files and node_modules..."
	rm -rf backend/node_modules backend/dist
	rm -rf web/node_modules web/.next
	rm -rf mobile/node_modules
	@echo "✅ Cleaned"

clean-all:
	@echo "⚠️  WARNING: This will remove all Docker volumes!"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker-compose down -v; \
		rm -rf backend/node_modules backend/dist; \
		rm -rf web/node_modules web/.next; \
		rm -rf mobile/node_modules; \
		echo "✅ Everything cleaned"; \
	fi

deploy:
	@echo "Deploying to production..."
	@echo "Building Docker images..."
	@docker-compose -f docker-compose.prod.yml build
	@echo "Pushing to registry..."
	@docker-compose -f docker-compose.prod.yml push
	@echo "Deploying stack..."
	@docker-compose -f docker-compose.prod.yml up -d
	@echo "✅ Deployment complete"

status:
	@echo "Service Status:"
	@docker-compose ps

check-env:
	@echo "Checking environment files..."
	@[ -f backend/.env ] && echo "✅ backend/.env exists" || echo "❌ backend/.env missing"
	@[ -f web/.env.local ] && echo "✅ web/.env.local exists" || echo "❌ web/.env.local missing"
	@[ -f mobile/.env ] && echo "✅ mobile/.env exists" || echo "❌ mobile/.env missing"
