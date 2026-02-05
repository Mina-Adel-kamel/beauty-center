# 📁 هيكل المشروع - Beauty Center Management System

## 📂 الهيكل الحالي

```
beauty-center/
│
├── 📁 frontend/                    ← كل ملفات الـ Frontend
│   ├── 📁 src/
│   │   ├── 📁 app/
│   │   │   ├── 📁 components/
│   │   │   ├── 📁 context/
│   │   │   ├── 📁 hooks/
│   │   │   └── App.tsx
│   │   ├── 📁 config/
│   │   ├── 📁 services/
│   │   ├── 📁 styles/
│   │   └── main.tsx
│   ├── 📄 package.json
│   ├── 📄 vite.config.ts
│   ├── 📄 tsconfig.json
│   └── 📄 index.html
│
├── 📁 backend/                     ← كل ملفات الـ Backend
│   ├── 📁 config/
│   │   ├── firebase.config.js
│   │   ├── mongodb.config.js
│   │   └── sqlserver.config.js
│   ├── 📁 controllers/
│   │   ├── customer.controller.js
│   │   ├── service.controller.js
│   │   ├── sale.controller.js
│   │   └── ...
│   ├── 📁 models/
│   │   └── 📁 mongodb/
│   ├── 📁 routes/
│   ├── 📁 middleware/
│   ├── 📁 utils/
│   │   ├── database.helper.js
│   │   └── dual-db.helper.js
│   ├── 📁 database/
│   │   └── sqlserver-schema.sql
│   ├── 📄 server.js
│   ├── 📄 package.json
│   └── 📄 .env
│
├── 📁 docs/                        ← التوثيق
│   ├── DUAL_STORAGE_INFO.md
│   ├── DUAL_DATABASE_GUIDE.md
│   ├── QUICK_START.md
│   └── SYSTEM_SUMMARY.md
│
└── 📄 README.md                    ← الملف الرئيسي
```

---

## 🚀 كيفية التشغيل

### 1️⃣ تشغيل الـ Backend

```bash
cd backend
npm install
npm start
```

**يعمل على**: `http://localhost:5000`

---

### 2️⃣ تشغيل الـ Frontend

```bash
cd frontend
npm install
npm run dev
```

**يعمل على**: `http://localhost:5173`

---

## 📁 Frontend (React + TypeScript + Vite)

### الهيكل:

```
frontend/
├── src/
│   ├── app/
│   │   ├── components/          # جميع الـ Components
│   │   │   ├── pages/          # الصفحات
│   │   │   ├── dialogs/        # النوافذ المنبثقة
│   │   │   ├── ui/             # Shadcn UI Components
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── LoginPage.tsx
│   │   ├── context/             # Context API
│   │   │   ├── AppContext.tsx
│   │   │   └── NotificationContext.tsx
│   │   ├── hooks/               # Custom Hooks
│   │   └── App.tsx              # المكون الرئيسي
│   ├── config/                  # الإعدادات
│   │   ├── api.config.ts
│   │   └── app.config.ts
│   ├── services/                # API Services
│   │   ├── api.service.ts
│   │   ├── customer.service.ts
│   │   ├── sale.service.ts
│   │   └── ...
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── styles/                  # التنسيقات
│   │   ├── fonts.css
│   │   ├── theme.css
│   │   └── index.css
│   └── main.tsx                 # Entry Point
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### المكتبات المستخدمة:
- ⚛️ React 18
- 🎨 Tailwind CSS v4
- 🧩 Shadcn UI
- 🔄 React Router
- 📊 Recharts
- 🔔 Sonner (Toasts)
- 🎯 Lucide Icons

---

## 📁 Backend (Node.js + Express)

### الهيكل:

```
backend/
├── config/                      # إعدادات قواعد البيانات
│   ├── mongodb.config.js       # MongoDB Connection
│   ├── sqlserver.config.js     # SQL Server Connection
│   └── firebase.config.js      # Firebase (للإشعارات)
├── controllers/                 # Business Logic
│   ├── customer.controller.js  # ✅ Dual DB
│   ├── service.controller.js   # ✅ Dual DB
│   ├── sale.controller.js      # ✅ Dual DB
│   ├── appointment.controller.js
│   ├── employee.controller.js
│   ├── expense.controller.js
│   ├── inventory.controller.js
│   ├── attendance.controller.js
│   └── ...
├── models/
│   └── mongodb/                 # Mongoose Models
│       ├── Customer.model.js
│       ├── Service.model.js
│       ├── Sale.model.js
│       └── ...
├── routes/                      # API Routes
│   ├── customer.routes.js
│   ├── service.routes.js
│   └── ...
├── middleware/
│   └── auth.middleware.js       # JWT Authentication
├── utils/
│   ├── database.helper.js       # قديم (SQL فقط)
│   └── dual-db.helper.js        # ✅ جديد (SQL + MongoDB)
├── database/
│   └── sqlserver-schema.sql     # SQL Server Schema
├── server.js                    # Entry Point
├── package.json
└── .env                         # Environment Variables
```

### قواعد البيانات:
- 🗄️ **SQL Server** - قاعدة رئيسية
- 🍃 **MongoDB** - قاعدة رئيسية (مع SQL)
- 🔥 **Firebase** - للإشعارات فقط

### المكتبات المستخدمة:
- 🚀 Express.js
- 🗄️ mssql (SQL Server)
- 🍃 mongoose (MongoDB)
- 🔥 firebase-admin
- 🔐 jsonwebtoken (JWT)
- 🔒 bcryptjs
- ✅ express-validator

---

## 🔗 الاتصال بين Frontend و Backend

### Frontend → Backend

**API Base URL**: `http://localhost:5000/api`

#### مثال:

```typescript
// في Frontend: /frontend/src/services/customer.service.ts
import api from './api.service';

export const getCustomers = async () => {
  const response = await api.get('/customers');
  return response.data;
};
```

```javascript
// في Backend: /backend/routes/customer.routes.js
router.get('/', getAllCustomers);
```

**النتيجة**: 
- Frontend يطلب: `GET http://localhost:5000/api/customers`
- Backend يستجيب من MongoDB أو SQL Server

---

## 🗄️ نظام التخزين المزدوج (Dual Storage)

### Controllers المحدثة:

✅ **customer.controller.js**
- حفظ في SQL + MongoDB
- قراءة من MongoDB (Fallback: SQL)

✅ **service.controller.js**
- حفظ في SQL + MongoDB
- قراءة من MongoDB (Fallback: SQL)

✅ **sale.controller.js**
- حفظ في SQL + MongoDB
- قراءة من MongoDB (Fallback: SQL)

### كيف يعمل؟

```javascript
// عند إضافة عميل
POST /api/customers

Backend يقوم بـ:
1. ✅ حفظ في MongoDB
2. ✅ حفظ في SQL Server
3. ✅ إرجاع: { savedIn: { mongodb: true, sqlserver: true } }
```

---

## 📝 Environment Variables

### Backend (.env):

```env
# Server
PORT=5000
NODE_ENV=development

# SQL Server
SQLSERVER_HOST=localhost
SQLSERVER_USER=sa
SQLSERVER_PASSWORD=YourPassword123
SQLSERVER_DATABASE=BeautyCenter

# MongoDB
MONGODB_URI=mongodb://localhost:27017/beauty_center

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d

# Firebase (للإشعارات)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

### Frontend:

لا يحتاج `.env` حالياً. جميع الإعدادات في:
- `/frontend/src/config/api.config.ts`
- `/frontend/src/config/app.config.ts`

---

## 🔧 npm Scripts

### Backend:

```json
{
  "start": "node server.js",
  "dev": "nodemon server.js",
  "setup-db": "node setup-databases.js"
}
```

### Frontend:

```json
{
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview"
}
```

---

## 📊 API Endpoints (70+)

### العملاء (Customers):
- `GET /api/customers` - جميع العملاء
- `GET /api/customers/:id` - عميل واحد
- `POST /api/customers` - إضافة عميل
- `PUT /api/customers/:id` - تحديث عميل
- `DELETE /api/customers/:id` - حذف عميل

### الخدمات (Services):
- `GET /api/services` - جميع الخدمات
- `POST /api/services` - إضافة خدمة
- `PUT /api/services/:id` - تحديث خدمة
- `DELETE /api/services/:id` - حذف خدمة

### المبيعات (Sales):
- `GET /api/sales` - جميع المبيعات
- `POST /api/sales` - إضافة مبيعة
- `GET /api/sales/:id` - تفاصيل مبيعة

... وأكثر من 60 endpoint آخر

---

## 🎨 التصميم

### الألوان:
- 🌸 **Primary**: وردي (#E91E63)
- 💜 **Secondary**: بنفسجي (#9C27B0)
- ⚪ **Background**: أبيض (#FFFFFF)

### الخط:
- 🔤 **Cairo** - للغة العربية

### UI Framework:
- ✨ Shadcn UI
- 🎨 Tailwind CSS v4

---

## 🚦 الحالة الحالية

### ✅ جاهز:
- [x] Frontend كامل (14 صفحة)
- [x] Backend كامل (70+ API)
- [x] نظام التخزين المزدوج (SQL + MongoDB)
- [x] المصادقة والصلاحيات
- [x] التقارير المالية
- [x] نظام المبيعات (POS)
- [x] إدارة المواعيد
- [x] إدارة العملاء
- [x] الحضور والانصراف

### ⏳ يمكن تحديثه:
- [ ] باقي Controllers للنظام المزدوج (9/12)
- [ ] Firebase Notifications
- [ ] طباعة الفواتير

---

## 📚 التوثيق

1. **DUAL_STORAGE_INFO.md** - شرح نظام التخزين المزدوج
2. **DUAL_DATABASE_GUIDE.md** - دليل إعداد قواعد البيانات
3. **QUICK_START.md** - البدء السريع
4. **SYSTEM_SUMMARY.md** - ملخص النظام
5. **PROJECT_STRUCTURE.md** - هذا الملف

---

## 🔒 الأمان

- ✅ JWT Authentication
- ✅ Password Hashing (bcrypt)
- ✅ Role-based Access Control (Admin / Cashier)
- ✅ Protected Routes
- ✅ Input Validation

---

## 🌐 اللغات

- 🇸🇦 العربية (الافتراضية)
- 🇬🇧 الإنجليزية (للفواتير)

---

## 📞 الدعم

أي مشاكل أو أسئلة؟ اقرأ:
- `/docs/DUAL_DATABASE_GUIDE.md`
- `/docs/QUICK_START.md`

---

**آخر تحديث**: 2025-02-05  
**الإصدار**: 2.0 (Dual Storage)  
**الحالة**: ✅ جاهز للاستخدام
