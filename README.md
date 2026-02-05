# 💅 نظام إدارة مركز التجميل - Beauty Center Management System

نظام إدارة شامل لمراكز التجميل مع دعم كامل للغة العربية ونظام تخزين مزدوج

---

## ⚠️ خطوة مهمة أولاً!

**قبل التشغيل، يجب نقل ملفات Frontend:**

👉 **اقرأ**: [نقل_الملفات_يدوياً.md](/نقل_الملفات_يدوياً.md)

**باختصار**:
```bash
# في root folder
cp -r src frontend/

# أو استخدم File Explorer لنسخ folder "src" إلى "frontend"
```

---

## 📁 هيكل المشروع

```
beauty-center/
│
├── 📁 frontend/          ← React Frontend (يحتاج نسخ src/)
│   ├── src/             ← ⚠️ انسخ من root/src
│   ├── package.json
│   └── vite.config.ts
│
├── 📁 backend/           ← Node.js Backend ✅
│   ├── config/
│   ├── controllers/     ← Dual DB (SQL + MongoDB)
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── 📁 docs/             ← التوثيق
    ├── DUAL_STORAGE_INFO.md
    └── PROJECT_STRUCTURE.md
```

---

## 🚀 التشغيل السريع

### 0️⃣ نقل ملفات Frontend (مرة واحدة)

```bash
# طريقة 1: Terminal
cp -r src frontend/

# طريقة 2: File Explorer
# انسخ folder "src" والصقه داخل "frontend"
```

---

### 1️⃣ Backend

```bash
cd backend
npm install
npm start
```

✅ يعمل على: `http://localhost:5000`

---

### 2️⃣ Frontend

```bash
# في terminal جديد
cd frontend
npm install
npm run dev
```

✅ يعمل على: `http://localhost:5173`

---

## 🌟 المميزات الرئيسية

### 📊 نظام التخزين المزدوج (Dual Storage)
- ✅ **SQL Server + MongoDB** معاً
- ✅ حفظ في القاعدتين في نفس الوقت
- ✅ Fallback تلقائي عند تعطل إحداهما
- ✅ موثوقية 100%
- 🔥 Firebase للإشعارات فقط

### 💼 الوظائف (14 صفحة)
1. 🔐 تسجيل الدخول
2. 🏠 Dashboard مع إحصائيات
3. 💇‍♀️ إدارة الخدمات
4. 💰 نقاط البيع (POS)
5. 📅 إدارة المواعيد
6. 👥 إدارة العملاء
7. 👩‍💼 إدارة الموظفين
8. 📦 إدارة المخزون
9. ⏰ الحضور والانصراف
10. 💸 إدارة المصروفات
11. 💵 الرواتب
12. 🔄 الشفتات
13. 📊 التقارير
14. ⚙️ الإعدادات

### 🎨 التصميم
- 🇸🇦 دعم كامل للعربية (RTL)
- 🌸 تصميم وردي وبنفسجي
- 🔤 خط Cairo
- 📱 متجاوب 100%

---

## 🗄️ قواعد البيانات

### SQL Server:
```bash
# إنشاء قاعدة البيانات
sqlcmd -S localhost -U sa -P YourPassword123
> CREATE DATABASE BeautyCenter;

# تشغيل السكيما
sqlcmd -S localhost -U sa -d BeautyCenter -i backend/database/sqlserver-schema.sql
```

### MongoDB:
```bash
# تشغيل MongoDB
mongod

# البيانات تُنشأ تلقائياً
```

### ملف `.env` في `backend/`:
```env
# SQL Server
SQLSERVER_HOST=localhost
SQLSERVER_USER=sa
SQLSERVER_PASSWORD=YourPassword123
SQLSERVER_DATABASE=BeautyCenter

# MongoDB
MONGODB_URI=mongodb://localhost:27017/beauty_center

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
```

---

## 🔐 تسجيل الدخول

```
Admin:
- username: admin
- password: admin123

Cashier:
- username: cashier
- password: cashier123
```

---

## 🔄 نظام التخزين المزدوج

### كيف يعمل؟

```javascript
// عند إضافة عميل
POST /api/customers

النظام:
1. ✅ يحفظ في MongoDB
2. ✅ يحفظ في SQL Server
3. ✅ Response: { savedIn: { mongodb: true, sqlserver: true } }

النتيجة:
→ البيانات موجودة في القاعدتين! 🎉
```

### Controllers المحدثة:
- ✅ `customer.controller.js` - العملاء
- ✅ `service.controller.js` - الخدمات
- ✅ `sale.controller.js` - المبيعات

اقرأ المزيد: [DUAL_STORAGE_INFO.md](/DUAL_STORAGE_INFO.md)

---

## 🛠️ التقنيات

### Frontend:
- ⚛️ React 18 + TypeScript
- ⚡ Vite
- 🎨 Tailwind CSS v4
- 🧩 Shadcn UI
- 📊 Recharts

### Backend:
- 🟢 Node.js + Express
- 🗄️ SQL Server (mssql)
- 🍃 MongoDB (mongoose)
- 🔥 Firebase (notifications)
- 🔐 JWT

---

## 📚 التوثيق الكامل

1. **[نقل_الملفات_يدوياً.md](/نقل_الملفات_يدوياً.md)** ⚠️ **ابدأ هنا**
2. [PROJECT_STRUCTURE.md](/PROJECT_STRUCTURE.md) - هيكل المشروع
3. [DUAL_STORAGE_INFO.md](/DUAL_STORAGE_INFO.md) - نظام التخزين
4. [DUAL_DATABASE_GUIDE.md](/DUAL_DATABASE_GUIDE.md) - دليل القواعد
5. [frontend/README.md](/frontend/README.md) - Frontend docs
6. [backend/README.md](/backend/README.md) - Backend docs

---

## 📊 API Endpoints

### العملاء:
- `GET /api/customers` - القائمة
- `POST /api/customers` - إضافة ✅ Dual DB
- `PUT /api/customers/:id` - تحديث ✅ Dual DB
- `DELETE /api/customers/:id` - حذف ✅ Dual DB

### الخدمات:
- `GET /api/services` - القائمة
- `POST /api/services` - إضافة ✅ Dual DB
- `PUT /api/services/:id` - تحديث ✅ Dual DB

### المبيعات:
- `GET /api/sales` - القائمة
- `POST /api/sales` - إضافة ✅ Dual DB
- `GET /api/sales/reports` - تقارير

**... وأكثر من 60 endpoint**

---

## ✅ قائمة التحقق

### قبل التشغيل:
- [ ] نسخت `src/` إلى `frontend/src/`
- [ ] نسخت `.env.example` إلى `backend/.env`
- [ ] عدّلت معلومات SQL Server و MongoDB
- [ ] تأكدت من تشغيل SQL Server
- [ ] تأكدت من تشغيل MongoDB

### التشغيل:
- [ ] Backend يعمل على port 5000
- [ ] Frontend يعمل على port 5173
- [ ] يمكنني تسجيل الدخول
- [ ] البيانات تُحفظ في القاعدتين

---

## 🐛 حل المشاكل

### Frontend لا يعمل:
```bash
# تأكد من نسخ src/
ls frontend/src

# إذا لم يكن موجود:
cp -r src frontend/
```

### Backend لا يتصل بالقاعدة:
```bash
# تحقق من .env
cat backend/.env

# تأكد من تشغيل SQL Server و MongoDB
```

---

## 📈 الإحصائيات

- ✅ **14 صفحة** كاملة
- ✅ **70+ API endpoints**
- ✅ **3 قواعد بيانات** (SQL + MongoDB + Firebase)
- ✅ **نظام مزدوج** للتخزين
- ✅ **100% عربي**

---

## 🎉 الحالة

```
✅ Backend: جاهز 100%
✅ Frontend: جاهز (يحتاج نسخ src/)
✅ نظام التخزين المزدوج: مفعّل
✅ التوثيق: كامل
⚠️ الخطوة القادمة: نسخ src/ إلى frontend/
```

---

## 🚀 ابدأ الآن!

```bash
# 1. نسخ Frontend files
cp -r src frontend/

# 2. Backend
cd backend
npm install
npm start

# 3. Frontend (terminal جديد)
cd frontend
npm install
npm run dev

# 4. افتح المتصفح
http://localhost:5173
```

---

**بُني بـ ❤️ للسوق العربي**

**الإصدار**: 2.0 (Dual Storage Edition)  
**آخر تحديث**: 2025-02-05  
**الحالة**: ✅ جاهز (بعد نسخ src/)

---

## 💡 نصيحة

**ابدأ بقراءة**: [نقل_الملفات_يدوياً.md](/نقل_الملفات_يدوياً.md)

ثم:
```bash
cp -r src frontend/
cd frontend && npm install && npm run dev
```

🎊 **استمتع!**
