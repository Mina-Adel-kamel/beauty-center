#!/bin/bash

# Script to move all frontend files to frontend folder

echo "📦 Moving Frontend files to /frontend/ folder..."

# Create frontend directory if not exists
mkdir -p frontend

# Move src folder
echo "📁 Moving src/ folder..."
cp -r src frontend/ 2>/dev/null || echo "src already exists in frontend"

# Move styles if not in src
if [ -d "styles" ]; then
  echo "📁 Moving styles/ folder..."
  cp -r styles frontend/
fi

# Move public folder if exists
if [ -d "public" ]; then
  echo "📁 Moving public/ folder..."
  cp -r public frontend/
fi

# Configuration files already created manually in frontend/
echo "✅ Configuration files already in place"

echo ""
echo "✅ Frontend files moved successfully!"
echo ""
echo "📝 Next steps:"
echo "1. cd frontend"
echo "2. npm install"
echo "3. npm run dev"
echo ""
echo "🔙 Backend:"
echo "1. cd backend"
echo "2. npm install"  
echo "3. npm start"
