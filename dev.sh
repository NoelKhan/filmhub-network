#!/bin/bash
set -euo pipefail

# FilmHub Network - Development Server (No Docker Required)
# This starts the backend with minimal infrastructure requirements

echo "🎬 FilmHub Network - Development Mode"
echo "====================================="
echo ""

cd backend

echo "📊 Database Options:"
echo ""
echo "Option 1: Use existing PostgreSQL"
echo "  - Ensure PostgreSQL is running locally"
echo "  - Database: filmhub_network should exist"
echo ""
echo "Option 2: Use SQLite (simplified, limited features)"
echo "  - No additional setup required"
echo "  - Good for quick testing"
echo ""

read -p "Use SQLite for development? (y/N): " use_sqlite

if [[ $use_sqlite =~ ^[Yy]$ ]]; then
    echo ""
    echo "📝 Configuring for SQLite..."
    
    # Update DATABASE_URL in .env
    if [ "$(uname)" = "Darwin" ]; then
        sed -i '' 's|DATABASE_URL=.*|DATABASE_URL="file:./dev.db"|' .env
    else
        sed -i 's|DATABASE_URL=.*|DATABASE_URL="file:./dev.db"|' .env
    fi
    
    # Update schema.prisma
    if [ "$(uname)" = "Darwin" ]; then
        sed -i '' 's/provider = "postgresql"/provider = "sqlite"/' prisma/schema.prisma
    else
        sed -i 's/provider = "postgresql"/provider = "sqlite"/' prisma/schema.prisma
    fi
    
    echo "✅ Configured for SQLite"
    echo ""
    echo "⚠️  Note: Some features are limited with SQLite:"
    echo "   - Arrays converted to JSON"
    echo "   - Decimal types use Float"
    echo "   - No native enums"
    echo ""
fi

echo "🔧 Generating Prisma Client..."
npx prisma generate

if [[ $use_sqlite =~ ^[Yy]$ ]]; then
    echo ""
    echo "🗄️  Creating SQLite database..."
    npx prisma db push --accept-data-loss
else
    echo ""
    echo "🗄️  Syncing with PostgreSQL..."
    npx prisma db push || {
        echo ""
        echo "❌ Failed to connect to PostgreSQL"
        echo ""
        echo "Please ensure:"
        echo "  1. PostgreSQL is running"
        echo "  2. Database 'filmhub_network' exists"
        echo "  3. Credentials in .env are correct"
        echo ""
        echo "To create the database:"
        echo "  createdb filmhub_network"
        echo ""
        exit 1
    }
fi

echo ""
echo "✅ Database ready!"
echo ""
echo "🚀 Starting development server..."
echo ""
echo "📍 Services will be available at:"
echo "   API: http://localhost:3000"
echo "   Docs: http://localhost:3000/api/docs"
echo ""

npm run dev
