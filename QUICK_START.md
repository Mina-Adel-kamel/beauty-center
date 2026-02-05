# 🚀 البدء السريع - Quick Start

## ⏱️ جاهز في 5 دقائق!

---

## الخطوة 1️⃣: تثبيت قواعد البيانات

### Windows:

#### SQL Server
```bash
# تحميل SQL Server Express من:
https://www.microsoft.com/sql-server/sql-server-downloads
# اختر Express Edition وقم بالتثبيت
```

#### MongoDB
```bash
# تحميل MongoDB Community من:
https://www.mongodb.com/try/download/community
# قم بالتثبيت مع MongoDB Compass
```

### Linux (Ubuntu/Debian):

```bash
# SQL Server
wget -qO- https://packages.microsoft.com/keys/microsoft.asc | sudo apt-key add -
sudo add-apt-repository "$(wget -qO- https://packages.microsoft.com/config/ubuntu/20.04/mssql-server-2019.list)"
sudo apt-get update
sudo apt-get install -y mssql-server
sudo /opt/mssql/bin/mssql-conf setup

# MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

---

## الخطوة 2️⃣: تثبيت المكتبات

```bash
# Frontend
npm install

# Backend
cd backend
npm install
```

---

## الخطوة 3️⃣: إعداد البيئة

```bash
cd backend
cp .env.example .env
```

افتح ملف `.env` وعدّل:

```env
# SQL Server
SQLSERVER_HOST=localhost
SQLSERVER_USER=sa
SQLSERVER_PASSWORD=YourPassword123  # ضع كلمة المرور التي اخترتها
SQLSERVER_DATABASE=BeautyCenter

# MongoDB (اتركها كما هي إذا كنت تستخدم الإعدادات الافتراضية)
MONGODB_URI=mongodb://localhost:27017/beauty_center

# Firebase (اختياري - اتركها فارغة الآن)
# FIREBASE_SERVICE_ACCOUNT=
```

---

## الخطوة 4️⃣: إنشاء قواعد البيانات

```bash
# داخل مجلد backend
npm run setup
```

**ستظهر لك:**
- ✅ SQL Server: جاهز
- ✅ MongoDB: جاهز
- ⚠️ Firebase: غير مُفعّل (طبيعي - اختياري)

**بيانات الدخول الافتراضية:**
- Username: `admin`
- Password: `admin123`

---

## الخطوة 5️⃣: تشغيل النظام

### Terminal 1 - Backend:
```bash
cd backend
npm start
```

**ستشاهد:**
```
🔌 جاري الاتصال بقواعد البيانات...

✅ SQL Server متصل بنجاح
✅ MongoDB متصل بنجاح

📊 حالة قواعد البيانات:
   • SQL Server: ✅ متصل
   • MongoDB: ✅ متصل
   • Firebase: ⚠️ غير مفعل

🚀 Server is running on port 5000
📍 API URL: http://localhost:5000/api
```

### Terminal 2 - Frontend:
```bash
npm run dev
```

**افتح المتصفح:**
```
http://localhost:5173
```

---

## ✅ تسجيل الدخول

استخدم:
- **Username**: `admin`
- **Password**: `admin123`

---

## 🎉 تهانينا!

النظام يعمل الآن! يمكنك:
- ✅ إضافة خدمات
- ✅ تسجيل عملاء
- ✅ إنشاء مواعيد
- ✅ تسجيل مبيعات
- ✅ وأكثر...

---

## 🔥 إضافة Firebase (اختياري)

إذا أردت تفعيل الإشعارات:

1. اذهب إلى: https://console.firebase.google.com/
2. أنشئ مشروع جديد
3. اذهب إلى **Project Settings** > **Service Accounts**
4. اضغط **Generate New Private Key**
5. انسخ محتوى الملف JSON
6. ضعه في `.env`:

```env
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"xxx",...}
```

7. أعد تشغيل Backend

---

## 🆘 مشاكل شائعة

### ❌ SQL Server لا يتصل

**Windows:**
```bash
# تحقق من أن خدمة SQL Server تعمل
services.msc
# ابحث عن SQL Server و تأكد أنها Running
```

**Linux:**
```bash
sudo systemctl status mssql-server
sudo systemctl restart mssql-server
```

### ❌ MongoDB لا يتصل

**Windows:**
```bash
# افتح Services وتأكد من MongoDB يعمل
services.msc
```

**Linux:**
```bash
sudo systemctl status mongod
sudo systemctl start mongod
```

### ❌ Port 5000 مستخدم

غيّر البورت في `/backend/.env`:
```env
PORT=3000
```

---

## 📚 الخطوات التالية

1. ✅ غيّر كلمة مرور admin من الإعدادات
2. ✅ أضف موظفين
3. ✅ أضف خدمات
4. ✅ سجّل أول عميل
5. ✅ ابدأ العمل!

**للمزيد:** اقرأ [DUAL_DATABASE_GUIDE.md](DUAL_DATABASE_GUIDE.md)

---

**🎯 هل واجهت مشكلة؟ تواصل معنا! 📧**
