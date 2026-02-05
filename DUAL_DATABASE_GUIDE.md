# 🗄️ دليل نظام قواعد البيانات المزدوج

## 📋 نظرة عامة

النظام الآن يعمل بـ **3 أنظمة معاً**:

1. **SQL Server** - قاعدة بيانات أساسية (للبيانات المهيكلة)
2. **MongoDB** - قاعدة بيانات أساسية (للمرونة والسرعة)
3. **Firebase** - للإشعارات الفورية فقط (Push Notifications)

---

## 🚀 التثبيت السريع

### 1️⃣ تثبيت SQL Server

```bash
# Windows: تحميل SQL Server Express
# https://www.microsoft.com/sql-server/sql-server-downloads

# Linux:
wget -qO- https://packages.microsoft.com/keys/microsoft.asc | sudo apt-key add -
sudo add-apt-repository "$(wget -qO- https://packages.microsoft.com/config/ubuntu/20.04/mssql-server-2019.list)"
sudo apt-get update
sudo apt-get install -y mssql-server
sudo /opt/mssql/bin/mssql-conf setup
```

### 2️⃣ تثبيت MongoDB

```bash
# Windows: تحميل MongoDB Community
# https://www.mongodb.com/try/download/community

# Linux:
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

### 3️⃣ إعداد Firebase (اختياري - للإشعارات)

1. اذهب إلى [Firebase Console](https://console.firebase.google.com/)
2. أنشئ مشروع جديد
3. اذهب إلى **Project Settings** > **Service Accounts**
4. اضغط **Generate New Private Key**
5. انسخ محتوى الملف إلى `.env` في متغير `FIREBASE_SERVICE_ACCOUNT`

---

## ⚙️ الإعدادات

### إنشاء ملف `.env`

```bash
cd backend
cp .env.example .env
```

### تعديل `.env`

```env
# SQL Server
SQLSERVER_HOST=localhost
SQLSERVER_USER=sa
SQLSERVER_PASSWORD=YourPassword123
SQLSERVER_DATABASE=BeautyCenter

# MongoDB
MONGODB_URI=mongodb://localhost:27017/beauty_center

# Firebase (اختياري)
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}

# قاعدة البيانات المفضلة للقراءة
PREFERRED_READ_DB=sqlserver
```

---

## 🗃️ إنشاء قواعد البيانات

### SQL Server

```bash
# تشغيل SQL Server Management Studio (SSMS) أو:
sqlcmd -S localhost -U sa -P YourPassword123

# تنفيذ السكيما
sqlcmd -S localhost -U sa -P YourPassword123 -i backend/database/sqlserver-schema.sql
```

### MongoDB

```bash
# MongoDB ستنشئ قاعدة البيانات تلقائياً عند أول عملية
# لا حاجة لإعداد إضافي
```

---

## 🔧 تثبيت المكتبات المطلوبة

```bash
cd backend
npm install mssql mongoose firebase-admin
```

---

## 🏃‍♂️ تشغيل النظام

```bash
# Backend
cd backend
npm start

# Frontend
npm run dev
```

---

## 📊 كيف يعمل النظام؟

### 1. حفظ البيانات

عند حفظ أي بيانات جديدة:
- ✅ يتم الحفظ في **SQL Server**
- ✅ يتم الحفظ في **MongoDB**
- ✅ إذا فشل أحدهما، البيانات محفوظة في الآخر

### 2. قراءة البيانات

عند قراءة البيانات:
- يقرأ من القاعدة المفضلة (حسب `PREFERRED_READ_DB`)
- إذا فشلت، يقرأ من القاعدة الأخرى تلقائياً
- **Fallback تلقائي** لضمان توفر البيانات دائماً

### 3. الإشعارات

- تُرسل عبر **Firebase Cloud Messaging**
- لا تتطلب قاعدة بيانات
- اختيارية تماماً (النظام يعمل بدونها)

---

## 🔄 المزامنة

### مزامنة يدوية

```javascript
// من SQL Server إلى MongoDB
import { syncSQLToMongo } from './utils/database.helper.js';
await syncSQLToMongo();

// من MongoDB إلى SQL Server
import { syncMongoToSQL } from './utils/database.helper.js';
await syncMongoToSQL();
```

### مزامنة تلقائية

في `.env`:
```env
AUTO_SYNC_ENABLED=true
SYNC_INTERVAL_MINUTES=30
```

---

## 🎯 متى تستخدم أي قاعدة بيانات؟

### SQL Server (مفضل لـ):
- ✅ التقارير المالية
- ✅ البيانات المهيكلة (الفواتير، المبيعات)
- ✅ العمليات المعقدة (Joins, Transactions)

### MongoDB (مفضل لـ):
- ✅ الإشعارات
- ✅ السجلات والـ Logs
- ✅ البيانات المرنة (Settings, Preferences)
- ✅ السرعة في القراءة والكتابة

### Firebase:
- ✅ الإشعارات الفورية (Push Notifications)
- ✅ تنبيهات الموبايل

---

## 🆘 استكشاف الأخطاء

### SQL Server لا يتصل

```bash
# تحقق من الخدمة
sudo systemctl status mssql-server

# أعد تشغيل الخدمة
sudo systemctl restart mssql-server
```

### MongoDB لا يتصل

```bash
# تحقق من الخدمة
sudo systemctl status mongod

# أعد تشغيل الخدمة
sudo systemctl restart mongod
```

### Firebase لا يعمل

- تحقق من صحة `FIREBASE_SERVICE_ACCOUNT` في `.env`
- تأكد من تفعيل Firebase Cloud Messaging في Console
- النظام يعمل بدون Firebase (الإشعارات فقط لن تعمل)

---

## 📝 ملاحظات مهمة

1. ⚠️ **النسخ الاحتياطي**: احتفظ بنسخة من كلا القاعدتين
2. ✅ **الأمان**: غيّر `JWT_SECRET` و Passwords في الـ Production
3. 🔄 **المزامنة**: فعّل المزامنة التلقائية لضمان تطابق البيانات
4. 🔥 **Firebase**: اختياري تماماً - النظام يعمل بدونه
5. 📊 **الأداء**: استخدم `PREFERRED_READ_DB` لتحديد القاعدة الأسرع

---

## ✅ الخلاصة

النظام الآن **مرن** و **آمن** و **قابل للتوسع**:
- ✅ قاعدتين بيانات أساسيتين (SQL Server + MongoDB)
- ✅ Firebase للإشعارات
- ✅ Fallback تلقائي
- ✅ مزامنة اختيارية
- ✅ يعمل حتى لو تعطلت إحدى القواعد

**الآن النظام جاهز للعمل! 🚀**
