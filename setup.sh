#!/bin/bash

# IoT Dashboard Setup Script
echo "🚀 بدء إعداد مشروع لوحة تحكم إنترنت الأشياء..."

# Check if .NET 8 is installed
if ! command -v dotnet &> /dev/null; then
    echo "❌ .NET 8 غير مثبت. يرجى تثبيت .NET 8 SDK أولاً"
    echo "📥 تحميل من: https://dotnet.microsoft.com/download/dotnet/8.0"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js غير مثبت. يرجى تثبيت Node.js 18+ أولاً"
    echo "📥 تحميل من: https://nodejs.org/"
    exit 1
fi

# Check if Angular CLI is installed
if ! command -v ng &> /dev/null; then
    echo "📦 تثبيت Angular CLI..."
    npm install -g @angular/cli@18
fi

echo "✅ التحقق من المتطلبات مكتمل"

# Restore .NET packages
echo "📦 استعادة حزم .NET..."
dotnet restore

# Build the solution
echo "🔨 بناء المشروع..."
dotnet build

# Install frontend dependencies
echo "📦 تثبيت حزم Frontend..."
cd frontend
npm install

# Build frontend
echo "🔨 بناء Frontend..."
npm run build

cd ..

echo "✅ تم إعداد المشروع بنجاح!"
echo ""
echo "🚀 لتشغيل المشروع:"
echo "   Backend:  dotnet run --project src/IoTDashboard.API"
echo "   Frontend: cd frontend && ng serve"
echo ""
echo "🌐 الروابط:"
echo "   API:      https://localhost:7001"
echo "   Swagger:  https://localhost:7001/swagger"
echo "   Frontend: http://localhost:4200"
echo ""
echo "🔑 بيانات تسجيل الدخول:"
echo "   مدير:     admin / admin123"
echo "   مشغل:     operator / operator123"
