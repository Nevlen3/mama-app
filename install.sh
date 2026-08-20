#!/bin/bash

# Install server dependencies
echo "📦 Installing server dependencies..."
cd server
npm install
npm run build
cd ..

# Install mobile dependencies
echo "📦 Installing mobile dependencies..."
cd mobile
npm install
cd ..

echo "✅ Installation complete!"
echo ""
echo "🚀 Start with:"
echo "   docker-compose up -d"
echo ""
echo "📱 Then run mobile app:"
echo "   cd mobile && npm start"
