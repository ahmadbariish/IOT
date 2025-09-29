# 🚀 دليل البدء السريع - IoT Dashboard

## التشغيل السريع (5 دقائق)

### 1. تشغيل Backend
```bash
# في Terminal الأول
cd /Users/ahmadbaresh/Desktop/project_web3
dotnet run --project src/IoTDashboard.API
```

### 2. تشغيل Frontend
```bash
# في Terminal الثاني
cd /Users/ahmadbaresh/Desktop/project_web3/frontend
npm install
ng serve
```

### 3. الوصول للتطبيق
- **Frontend**: http://localhost:4200
- **API**: https://localhost:7001
- **Swagger**: https://localhost:7001/swagger

### 4. تسجيل الدخول
- **مدير**: `admin` / `admin123`
- **مشغل**: `operator` / `operator123`

## 🐳 باستخدام Docker (أسرع)

```bash
# تشغيل كامل المشروع
docker-compose up -d

# عرض السجلات
docker-compose logs -f

# إيقاف
docker-compose down
```

## 📋 الميزات المتاحة

### ✅ مكتملة
- [x] تسجيل الدخول مع JWT
- [x] لوحة تحكم رئيسية مع مخططات
- [x] مراقبة في الوقت الفعلي (SignalR)
- [x] إدارة الأجهزة
- [x] نظام التنبيهات
- [x] إعدادات الحدود (للمديرين)
- [x] واجهة عربية RTL
- [x] وضع مظلم/فاتح
- [x] تصميم متجاوب

### 🔄 البيانات المباشرة
- درجة الحرارة (كل 2 ثانية)
- الرطوبة (مخطط خطي)
- ثاني أكسيد الكربون (مع اتجاه)
- حالة الأجهزة
- التنبيهات التلقائية

### 🎨 الواجهة
- خط Cairo العربي
- ألوان متدرجة حسب القيم
- أيقونات SVG
- رسوم بيانية تفاعلية
- إشعارات منبثقة

## 🛠️ استكشاف الأخطاء

### مشاكل شائعة

**Backend لا يعمل:**
```bash
# تحقق من .NET 8
dotnet --version

# استعادة الحزم
dotnet restore

# بناء المشروع
dotnet build
```

**Frontend لا يعمل:**
```bash
# تحقق من Node.js
node --version

# تثبيت Angular CLI
npm install -g @angular/cli@18

# تثبيت الحزم
cd frontend && npm install
```

**مشاكل CORS:**
- تأكد من أن Backend يعمل على https://localhost:7001
- تأكد من أن Frontend يعمل على http://localhost:4200

## 📱 اختبار الميزات

1. **تسجيل الدخول** - جرب كلا الحسابين
2. **لوحة التحكم** - راقب البيانات المباشرة
3. **الأجهزة** - انقر على جهاز لعرض التفاصيل
4. **التنبيهات** - راقب التنبيهات الجديدة
5. **الإعدادات** - غير الحدود (مدير فقط)
6. **الوضع المظلم** - جرب التبديل

## 🔧 تخصيص المشروع

### تغيير الحدود الافتراضية
في `src/IoTDashboard.API/appsettings.json`:
```json
{
  "ThresholdSettings": {
    "TemperatureMin": 15.0,
    "TemperatureMax": 35.0,
    "HumidityMin": 30.0,
    "HumidityMax": 80.0,
    "Co2Min": 300.0,
    "Co2Max": 1000.0
  }
}
```

### إضافة أجهزة جديدة
في `src/IoTDashboard.Infrastructure/Services/TelemetryService.cs`:
```csharp
new() { Id = "device_006", Name = "جهاز جديد", Status = DeviceStatus.Online }
```

### تغيير تردد البث
في `src/IoTDashboard.Infrastructure/Services/TelemetryBackgroundService.cs`:
```csharp
await Task.Delay(2000, stoppingToken); // 2 ثوان
```

## 📞 الدعم

إذا واجهت مشاكل:
1. تحقق من السجلات في Terminal
2. تأكد من المتطلبات
3. جرب إعادة تشغيل الخدمات
4. استخدم Docker للتشغيل السريع

---
**🎉 استمتع باستخدام لوحة تحكم إنترنت الأشياء!**
