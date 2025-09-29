# IoT Dashboard Setup Script for Windows PowerShell
Write-Host "🚀 بدء إعداد مشروع لوحة تحكم إنترنت الأشياء..." -ForegroundColor Green

# Check if .NET 8 is installed
try {
    $dotnetVersion = dotnet --version
    Write-Host "✅ .NET $dotnetVersion مثبت" -ForegroundColor Green
} catch {
    Write-Host "❌ .NET 8 غير مثبت. يرجى تثبيت .NET 8 SDK أولاً" -ForegroundColor Red
    Write-Host "📥 تحميل من: https://dotnet.microsoft.com/download/dotnet/8.0" -ForegroundColor Yellow
    exit 1
}

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion مثبت" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js غير مثبت. يرجى تثبيت Node.js 18+ أولاً" -ForegroundColor Red
    Write-Host "📥 تحميل من: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if Angular CLI is installed
try {
    $ngVersion = ng version
    Write-Host "✅ Angular CLI مثبت" -ForegroundColor Green
} catch {
    Write-Host "📦 تثبيت Angular CLI..." -ForegroundColor Yellow
    npm install -g @angular/cli@18
}

Write-Host "✅ التحقق من المتطلبات مكتمل" -ForegroundColor Green

# Restore .NET packages
Write-Host "📦 استعادة حزم .NET..." -ForegroundColor Yellow
dotnet restore

# Build the solution
Write-Host "🔨 بناء المشروع..." -ForegroundColor Yellow
dotnet build

# Install frontend dependencies
Write-Host "📦 تثبيت حزم Frontend..." -ForegroundColor Yellow
Set-Location frontend
npm install

# Build frontend
Write-Host "🔨 بناء Frontend..." -ForegroundColor Yellow
npm run build

Set-Location ..

Write-Host "✅ تم إعداد المشروع بنجاح!" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 لتشغيل المشروع:" -ForegroundColor Cyan
Write-Host "   Backend:  dotnet run --project src/IoTDashboard.API" -ForegroundColor White
Write-Host "   Frontend: cd frontend && ng serve" -ForegroundColor White
Write-Host ""
Write-Host "🌐 الروابط:" -ForegroundColor Cyan
Write-Host "   API:      https://localhost:7001" -ForegroundColor White
Write-Host "   Swagger:  https://localhost:7001/swagger" -ForegroundColor White
Write-Host "   Frontend: http://localhost:4200" -ForegroundColor White
Write-Host ""
Write-Host "🔑 بيانات تسجيل الدخول:" -ForegroundColor Cyan
Write-Host "   مدير:     admin / admin123" -ForegroundColor White
Write-Host "   مشغل:     operator / operator123" -ForegroundColor White
