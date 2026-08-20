@echo off
REM Install server dependencies
echo 📦 Installing server dependencies...
cd server
call npm install
call npm run build
cd ..

REM Install mobile dependencies
echo 📦 Installing mobile dependencies...
cd mobile
call npm install
cd ..

echo ✅ Installation complete!
echo.
echo 🚀 Start with:
echo    docker-compose up -d
echo.
echo 📱 Then run mobile app:
echo    cd mobile ^&^& npm start
