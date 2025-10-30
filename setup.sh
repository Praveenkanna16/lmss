#!/bin/bash

echo "🚀 Setting up GenZEd LMS..."

# Check if MongoDB is running
if ! pgrep -f mongod > /dev/null; then
    echo "📦 Starting MongoDB..."
    sudo mkdir -p /usr/local/var/mongodb /usr/local/var/log/mongodb
    sudo chown -R $(whoami) /usr/local/var/mongodb /usr/local/var/log/mongodb
    mongod --dbpath /usr/local/var/mongodb --logpath /usr/local/var/log/mongodb/mongo.log --fork
    echo "✅ MongoDB started"
else
    echo "✅ MongoDB is already running"
fi

# Check if backend dependencies are installed
if [ ! -d "lms-backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd lms-backend && npm install
    echo "✅ Backend dependencies installed"
else
    echo "✅ Backend dependencies already installed"
fi

# Check if frontend dependencies are installed
if [ ! -d "LMS-Project/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd LMS-Project && npm install
    echo "✅ Frontend dependencies installed"
else
    echo "✅ Frontend dependencies already installed"
fi

echo ""
echo "🎯 Starting servers..."
echo ""
echo "1️⃣  Starting Backend Server (Terminal 1):"
echo "   cd lms-backend && npm start"
echo ""
echo "2️⃣  Starting Frontend Server (Terminal 2):"
echo "   cd LMS-Project && npm run dev"
echo ""
echo "🌐 Access your application at: http://localhost:8080"
echo "🔗 Backend API at: http://localhost:5001"
echo ""
echo "✨ Happy coding! The registration should now work perfectly."
