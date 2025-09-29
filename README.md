# لوحة تحكم إنترنت الأشياء - IoT Real-Time Dashboard

## نظرة عامة

هذا المشروع عبارة عن لوحة تحكم شاملة لمراقبة أجهزة إنترنت الأشياء في الوقت الفعلي، مبنية باستخدام ASP.NET Core 8 و Angular 18 مع دعم كامل للغة العربية والاتجاه من اليمين إلى اليسار (RTL).

## الميزات الرئيسية

### 🔧 Backend (ASP.NET Core 8)
- **Web API** مع Swagger للتوثيق
- **SignalR Hub** للبث المباشر للبيانات
- **Background Service** لمحاكاة بيانات أجهزة الاستشعار
- **JWT Authentication** مع أدوار المستخدمين
- **Clean Architecture** مع طبقات منفصلة
- **Health Checks** لمراقبة صحة النظام
- **CORS** مُعد للعمل مع Angular

### 🎨 Frontend (Angular 18)
- **RTL Layout** مع دعم كامل للعربية
- **TailwindCSS** مع خط Cairo
- **Dark/Light Mode** مع حفظ التفضيلات
- **Real-time Charts** باستخدام Chart.js
- **SignalR Integration** مع RxJS
- **Responsive Design** متوافق مع جميع الأجهزة
- **Role-based Access Control**

### 📊 الميزات الوظيفية
- **مراقبة في الوقت الفعلي** لدرجة الحرارة والرطوبة وثاني أكسيد الكربون
- **تنبيهات ذكية** مع حدود قابلة للتخصيص
- **إدارة الأجهزة** مع تفاصيل شاملة
- **سجل التنبيهات** مع إمكانية التصفية
- **إعدادات النظام** للمديرين
- **مصادقة المستخدمين** مع أدوار مختلفة

## المتطلبات

### Backend
- .NET 8.0 SDK
- Visual Studio 2022 أو VS Code

### Frontend
- Node.js 18+
- npm أو yarn
- Angular CLI 18

## خطوات التشغيل

### 1. تشغيل Backend

```bash
# الانتقال إلى مجلد المشروع
cd /Users/ahmadbaresh/Desktop/project_web3

# استعادة الحزم
dotnet restore

# تشغيل المشروع
dotnet run --project src/IoTDashboard.API
```

الـ API سيكون متاحاً على:
- HTTP: `http://localhost:5000`
- HTTPS: `https://localhost:7001`
- Swagger: `https://localhost:7001/swagger`

### 2. تشغيل Frontend

```bash
# الانتقال إلى مجلد Frontend
cd frontend

# تثبيت الحزم
npm install

# تشغيل المشروع
ng serve
```

الـ Frontend سيكون متاحاً على: `http://localhost:4200`

### 3. بيانات تسجيل الدخول التجريبية

**مدير النظام:**
- اسم المستخدم: `admin`
- كلمة المرور: `admin123`

**مشغل النظام:**
- اسم المستخدم: `operator`
- كلمة المرور: `operator123`

## استخدام Docker

### تشغيل كامل المشروع

```bash
# تشغيل جميع الخدمات
docker-compose up -d

# عرض السجلات
docker-compose logs -f

# إيقاف الخدمات
docker-compose down
```

### تشغيل Backend فقط

```bash
# بناء وتشغيل Backend
docker build -f src/IoTDashboard.API/Dockerfile -t iot-dashboard-api .
docker run -p 7001:80 iot-dashboard-api
```

### تشغيل Frontend فقط

```bash
# بناء وتشغيل Frontend
cd frontend
docker build -t iot-dashboard-frontend .
docker run -p 4200:80 iot-dashboard-frontend
```

## هيكل المشروع

```
project_web3/
├── src/
│   ├── IoTDashboard.API/          # Web API
│   ├── IoTDashboard.Core/         # Models & Interfaces
│   └── IoTDashboard.Infrastructure/ # Services & Data
├── frontend/                      # Angular Application
├── tests/                         # Unit Tests
├── docker-compose.yml            # Docker Configuration
└── README.md                     # هذا الملف
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - تسجيل الدخول
- `GET /api/auth/validate` - التحقق من الرمز المميز

### Telemetry
- `GET /api/telemetry/devices` - قائمة الأجهزة
- `GET /api/telemetry/devices/{id}` - تفاصيل جهاز
- `GET /api/telemetry/latest/{deviceId}` - آخر بيانات استشعار
- `GET /api/telemetry/history/{deviceId}` - تاريخ البيانات
- `GET /api/telemetry/alerts` - قائمة التنبيهات
- `GET /api/telemetry/thresholds` - إعدادات الحدود
- `PUT /api/telemetry/thresholds` - تحديث الحدود (Admin فقط)

### Health
- `GET /api/health` - فحص صحة النظام

## SignalR Hub

### الاتصال
```javascript
const connection = new signalR.HubConnectionBuilder()
    .withUrl("/telemetryHub", {
        accessTokenFactory: () => token
    })
    .build();
```

### الأحداث
- `ReceiveTelemetry` - بيانات استشعار جديدة
- `ReceiveAlert` - تنبيه جديد
- `ReceiveDeviceStatusUpdate` - تحديث حالة الجهاز

## إعدادات الحدود

يمكن للمديرين تعديل الحدود من خلال واجهة الإعدادات:

- **درجة الحرارة**: 15°C - 35°C (افتراضي)
- **الرطوبة**: 30% - 80% (افتراضي)
- **ثاني أكسيد الكربون**: 300 - 1000 ppm (افتراضي)

## الاختبارات

```bash
# تشغيل اختبارات Backend
dotnet test

# تشغيل اختبارات Frontend
cd frontend
ng test
```

## المتغيرات البيئية

### Backend
```json
{
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyThatIsAtLeast32CharactersLong!",
    "Issuer": "IoTDashboard",
    "Audience": "IoTDashboardUsers",
    "ExpiryHours": 24
  },
  "CorsSettings": {
    "AllowedOrigins": ["http://localhost:4200"]
  }
}
```

### Frontend
```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:7001'
};
```

## التطوير المستقبلي

### إضافات مقترحة
- [ ] قاعدة بيانات حقيقية (PostgreSQL/SQL Server)
- [ ] نظام إشعارات متقدم (Email, SMS)
- [ ] تصدير البيانات (PDF, Excel)
- [ ] تحليلات متقدمة وذكاء اصطناعي
- [ ] دعم أجهزة استشعار حقيقية
- [ ] نظام نسخ احتياطي
- [ ] مراقبة الأداء (Application Insights)

### تحسينات الأداء
- [ ] Redis للـ Caching
- [ ] Message Queue (RabbitMQ/Azure Service Bus)
- [ ] CDN للملفات الثابتة
- [ ] Lazy Loading للصور
- [ ] Service Worker للـ PWA

## المساهمة

1. Fork المشروع
2. إنشاء فرع للميزة الجديدة (`git checkout -b feature/AmazingFeature`)
3. Commit التغييرات (`git commit -m 'Add some AmazingFeature'`)
4. Push إلى الفرع (`git push origin feature/AmazingFeature`)
5. فتح Pull Request

## الترخيص

هذا المشروع مرخص تحت رخصة MIT - انظر ملف [LICENSE](LICENSE) للتفاصيل.

## الدعم

إذا واجهت أي مشاكل أو لديك أسئلة، يرجى فتح issue في GitHub أو التواصل مع فريق التطوير.

---

**تم تطوير هذا المشروع باستخدام أحدث التقنيات لضمان الأداء العالي والأمان والسهولة في الاستخدام.**
