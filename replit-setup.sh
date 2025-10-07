#!/bin/bash

echo "🚀 Setting up SMB Social Media Growth Assistant for Replit..."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
else
    echo "✅ Dependencies already installed"
fi

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
npx prisma generate

# Check if database exists
if [ ! -f "dev.db" ]; then
    echo "🗄️ Creating database..."
    npx prisma db push
else
    echo "✅ Database already exists"
fi

echo "✅ Setup complete! Starting the application..."
echo "🌐 Your app will be available at: https://$REPL_SLUG.$REPL_OWNER.repl.co"

# Start the application
npm run dev:safe
