#!/bin/bash

# 🍣 Sushi Restaurant Platform - Quick Start Script

echo "🍣 Starting Sushi Restaurant Platform Setup..."

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "📦 Installing pnpm..."
    npm install -g pnpm
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Create environment files
echo "🔧 Creating environment files..."

# API environment
cat > services/api/.env << EOL
DATABASE_URL="postgresql://postgres:password@localhost:5432/sushi_db"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-jwt-key-change-this"
STRIPE_SECRET_KEY="sk_test_..."
EOL

# Voice AI environment
cat > services/voice-ai/.env << EOL
OPENAI_API_KEY="sk-..."
PINECONE_API_KEY="your-pinecone-key"
PINECONE_ENVIRONMENT="gcp-starter"
PORT=3001
ALLOWED_ORIGINS="http://localhost:3000"
EOL

# Web app environment
cat > apps/web/.env.local << EOL
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
NEXT_PUBLIC_VOICE_WS_URL="ws://localhost:3001/voice"
EOL

echo "⚠️  Please update the .env files with your actual API keys!"
echo ""
echo "📚 Required services:"
echo "  - PostgreSQL (localhost:5432)"
echo "  - Redis (localhost:6379)"
echo ""
echo "🚀 To start development:"
echo "  pnpm dev"
echo ""
echo "🎯 Services will be available at:"
echo "  - Web App: http://localhost:3000"
echo "  - API: http://localhost:3000/api"
echo "  - Voice AI: ws://localhost:3001/voice"
echo ""
echo "✅ Setup complete! Happy coding! 🍣"
