#!/bin/bash
set -euo pipefail

# FilmHub Network - Status Check Script
# Verifies that all components are properly configured

echo "🎬 FilmHub Network - Status Check"
echo "================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check counters
CHECKS_PASSED=0
CHECKS_FAILED=0
CHECKS_WARNING=0

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if a port is in use
port_in_use() {
    lsof -i :"$1" >/dev/null 2>&1
}

# Function to print check result
print_check() {
    local status=$1
    local message=$2
    
    if [ "$status" = "PASS" ]; then
        echo -e "${GREEN}✅${NC} $message"
        ((CHECKS_PASSED++))
    elif [ "$status" = "FAIL" ]; then
        echo -e "${RED}❌${NC} $message"
        ((CHECKS_FAILED++))
    else
        echo -e "${YELLOW}⚠️${NC} $message"
        ((CHECKS_WARNING++))
    fi
}

echo "📋 Checking Prerequisites..."
echo ""

# Check Node.js
if command_exists node; then
    NODE_VERSION=$(node -v)
    print_check "PASS" "Node.js installed ($NODE_VERSION)"
else
    print_check "FAIL" "Node.js not installed"
fi

# Check npm
if command_exists npm; then
    NPM_VERSION=$(npm -v)
    print_check "PASS" "npm installed ($NPM_VERSION)"
else
    print_check "FAIL" "npm not installed"
fi

# Check Docker
if command_exists docker; then
    if docker info >/dev/null 2>&1; then
        DOCKER_VERSION=$(docker -v | cut -d ' ' -f3 | cut -d ',' -f1)
        print_check "PASS" "Docker installed and running ($DOCKER_VERSION)"
    else
        print_check "FAIL" "Docker installed but not running"
    fi
else
    print_check "FAIL" "Docker not installed"
fi

echo ""
echo "📦 Checking Dependencies..."
echo ""

# Check backend dependencies
if [ -d "backend/node_modules" ]; then
    print_check "PASS" "Backend dependencies installed"
else
    print_check "FAIL" "Backend dependencies not installed (run: cd backend && npm install)"
fi

# Check web dependencies
if [ -d "web/node_modules" ]; then
    print_check "PASS" "Web dependencies installed"
else
    print_check "FAIL" "Web dependencies not installed (run: cd web && npm install)"
fi

# Check mobile dependencies
if [ -d "mobile/node_modules" ]; then
    print_check "PASS" "Mobile dependencies installed"
else
    print_check "FAIL" "Mobile dependencies not installed (run: cd mobile && npm install)"
fi

echo ""
echo "⚙️  Checking Configuration..."
echo ""

# Check backend .env
if [ -f "backend/.env" ]; then
    print_check "PASS" "Backend .env file exists"
else
    print_check "FAIL" "Backend .env file missing (run: cd backend && cp .env.example .env)"
fi

# Check web .env
if [ -f "web/.env.local" ]; then
    print_check "PASS" "Web .env.local file exists"
else
    print_check "FAIL" "Web .env.local file missing (run: cd web && cp .env.example .env.local)"
fi

# Check mobile .env
if [ -f "mobile/.env" ]; then
    print_check "PASS" "Mobile .env file exists"
else
    print_check "FAIL" "Mobile .env file missing (run: cd mobile && cp .env.example .env)"
fi

# Check Prisma client
if [ -d "backend/node_modules/@prisma/client" ]; then
    print_check "PASS" "Prisma client generated"
else
    print_check "WARN" "Prisma client not generated (run: cd backend && npx prisma generate)"
fi

echo ""
echo "🐳 Checking Docker Services..."
echo ""

# Check if Docker containers are running
if docker info >/dev/null 2>&1; then
    # PostgreSQL
    if docker ps | grep -q filmhub-postgres; then
        print_check "PASS" "PostgreSQL container running"
    else
        print_check "WARN" "PostgreSQL container not running (run: docker-compose -f docker-compose.dev.yml up -d)"
    fi
    
    # Redis
    if docker ps | grep -q filmhub-redis; then
        print_check "PASS" "Redis container running"
    else
        print_check "WARN" "Redis container not running"
    fi
    
    # MongoDB
    if docker ps | grep -q filmhub-mongodb; then
        print_check "PASS" "MongoDB container running"
    else
        print_check "WARN" "MongoDB container not running"
    fi
    
    # ElasticSearch
    if docker ps | grep -q filmhub-elasticsearch; then
        print_check "PASS" "ElasticSearch container running"
    else
        print_check "WARN" "ElasticSearch container not running"
    fi
else
    print_check "WARN" "Docker not running - cannot check containers"
fi

echo ""
echo "🔌 Checking Ports..."
echo ""

# Check if required ports are available or in use by our services
if port_in_use 3000; then
    print_check "WARN" "Port 3000 in use (Backend API)"
else
    print_check "WARN" "Port 3000 not in use (Backend not running)"
fi

if port_in_use 3001; then
    print_check "WARN" "Port 3001 in use (Web App)"
else
    print_check "WARN" "Port 3001 not in use (Web not running)"
fi

if port_in_use 5432; then
    print_check "PASS" "Port 5432 in use (PostgreSQL)"
else
    print_check "WARN" "Port 5432 not in use (PostgreSQL not running)"
fi

if port_in_use 6379; then
    print_check "PASS" "Port 6379 in use (Redis)"
else
    print_check "WARN" "Port 6379 not in use (Redis not running)"
fi

echo ""
echo "📁 Checking Project Structure..."
echo ""

# Check key directories
[ -d "backend/src" ] && print_check "PASS" "Backend source directory exists" || print_check "FAIL" "Backend source directory missing"
[ -d "web/app" ] && print_check "PASS" "Web app directory exists" || print_check "FAIL" "Web app directory missing"
[ -d "mobile/src" ] && print_check "PASS" "Mobile src directory exists" || print_check "FAIL" "Mobile src directory missing"
[ -f "backend/prisma/schema.prisma" ] && print_check "PASS" "Prisma schema exists" || print_check "FAIL" "Prisma schema missing"

echo ""
echo "================================="
echo "📊 Summary"
echo "================================="
echo -e "${GREEN}✅ Passed: $CHECKS_PASSED${NC}"
echo -e "${YELLOW}⚠️  Warnings: $CHECKS_WARNING${NC}"
echo -e "${RED}❌ Failed: $CHECKS_FAILED${NC}"
echo ""

if [ $CHECKS_FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 Your FilmHub Network environment is ready!${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. Start infrastructure: ./start.sh"
    echo "  2. Start backend: cd backend && npm run dev"
    echo "  3. Start web: cd web && npm run dev"
    echo "  4. Start mobile: cd mobile && npx expo start"
    echo ""
else
    echo -e "${RED}⚠️  Some checks failed. Please address the issues above.${NC}"
    echo ""
    echo "Quick fixes:"
    echo "  - Install dependencies: npm install in each directory"
    echo "  - Copy env files: cp .env.example .env"
    echo "  - Start Docker: Open Docker Desktop"
    echo "  - Run setup: ./start.sh"
    echo ""
fi
