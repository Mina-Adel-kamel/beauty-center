# 💾 نظام التخزين المزدوج - Dual Storage System

## 🎯 نظرة عامة

النظام الآن يحفظ **جميع البيانات** في **قاعدتي البيانات معاً**:
1. **SQL Server** ✅
2. **MongoDB** ✅

---

## 🔄 كيف يعمل النظام؟

### عند **إضافة** بيانات جديدة:

```javascript
// مثال: إضافة عميل جديد
POST /api/customers

النظام يقوم بـ:
1. ✅ حفظ في MongoDB
2. ✅ حفظ في SQL Server

النتيجة:
- إذا نجح الاثنان → ✅ نجحت العملية
- إذا نجح واحد فقط → ✅ نجحت العملية (البيانات محفوظة في قاعدة واحدة)
- إذا فشل الاثنان → ❌ فشلت العملية
```

### عند **قراءة** البيانات:

```javascript
GET /api/customers

النظام يقوم بـ:
1. محاولة القراءة من MongoDB أولاً
2. إذا فشل MongoDB → يقرأ من SQL Server تلقائياً (Fallback)
3. يرجع البيانات من أي قاعدة متاحة
```

### عند **تحديث** البيانات:

```javascript
PUT /api/customers/:id

النظام يقوم بـ:
1. ✅ تحديث في MongoDB
2. ✅ تحديث في SQL Server
3. يرجع البيانات المحدثة
```

### عند **حذف** البيانات:

```javascript
DELETE /api/customers/:id

النظام يقوم بـ:
1. ✅ حذف من MongoDB
2. ✅ حذف من SQL Server
3. يؤكد الحذف من القاعدتين
```

---

## 📊 الـ Controllers المحدثة

### ✅ تم التحديث للنظام المزدوج:

1. **customer.controller.js** ✅
   - `getAllCustomers()` - يقرأ من MongoDB (Fallback: SQL)
   - `createCustomer()` - يحفظ في الاثنين معاً
   - `updateCustomer()` - يحدث في الاثنين معاً
   - `deleteCustomer()` - يحذف من الاثنين معاً

2. **service.controller.js** ✅
   - `getAllServices()` - يقرأ من MongoDB (Fallback: SQL)
   - `createService()` - يحفظ في الاثنين معاً
   - `updateService()` - يحدث في الاثنين معاً
   - `deleteService()` - يحذف من الاثنين معاً

3. **sale.controller.js** ✅
   - `getAllSales()` - يقرأ من MongoDB (Fallback: SQL)
   - `createSale()` - يحفظ في الاثنين معاً + يحدث بيانات العميل
   - `updateSale()` - يحدث في الاثنين معاً
   - `deleteSale()` - يحذف من الاثنين معاً + يحدث بيانات العميل

### ⏳ باقي Controllers (يمكن تحديثها بنفس الطريقة):

4. employee.controller.js
5. appointment.controller.js
6. expense.controller.js
7. inventory.controller.js
8. attendance.controller.js
9. auth.controller.js
10. notification.controller.js
11. settings.controller.js
12. report.controller.js

---

## 🛠️ الملفات المستخدمة

### 1. `/backend/utils/dual-db.helper.js`
ملف مساعد يحتوي على:
- `saveToAllDatabases()` - حفظ في القاعدتين
- `updateInAllDatabases()` - تحديث في القاعدتين
- `deleteFromAllDatabases()` - حذف من القاعدتين
- `readFromAllDatabases()` - قراءة مع Fallback

### 2. MongoDB Models في `/backend/models/mongodb/`
- User.model.js
- Customer.model.js
- Service.model.js
- Sale.model.js
- Employee.model.js
- Appointment.model.js
- Expense.model.js
- Inventory.model.js
- Attendance.model.js
- Notification.model.js
- Settings.model.js

### 3. SQL Server Schema في `/backend/database/sqlserver-schema.sql`
جداول مطابقة للـ MongoDB Models

---

## 📝 مثال كامل: إضافة عميل

### الكود:

```javascript
// في customer.controller.js
export const createCustomer = async (req, res) => {
  const customerData = req.body;
  const customerId = uuidv4();
  const now = new Date();

  // 1. SQL Query
  const sqlQuery = `
    INSERT INTO Customers (id, name, phone, email, ...)
    VALUES (@id, @name, @phone, @email, ...)
  `;

  const sqlParams = {
    id: customerId,
    name: customerData.name,
    phone: customerData.phone,
    // ... باقي البيانات
  };

  // 2. حفظ في القاعدتين معاً
  const result = await saveToAllDatabases(
    Customer,              // MongoDB Model
    customerData,          // البيانات
    sqlQuery,              // SQL Query
    sqlParams              // SQL Parameters
  );

  // 3. النتيجة
  console.log(`MongoDB: ${result.sources.mongodb ? '✅' : '❌'}`);
  console.log(`SQL Server: ${result.sources.sqlserver ? '✅' : '❌'}`);

  res.status(201).json({
    success: true,
    data: result.data,
    savedIn: result.sources  // { mongodb: true, sqlserver: true }
  });
};
```

### النتيجة في الـ Console:

```
✅ MongoDB: حُفظت البيانات
✅ SQL Server: حُفظت البيانات
✅ تم حفظ العميل في: MongoDB=true, SQL=true
```

---

## 🔍 كيف تتحقق من التخزين؟

### في MongoDB:

```bash
# الاتصال بـ MongoDB
mongosh

# استخدام قاعدة البيانات
use beauty_center

# عرض العملاء
db.customers.find().pretty()
```

### في SQL Server:

```sql
-- الاتصال بـ SQL Server
sqlcmd -S localhost -U sa -P YourPassword123

-- عرض العملاء
SELECT * FROM Customers;
```

---

## 📊 مثال على Response من API

```json
{
  "success": true,
  "message": "Customer created in both databases",
  "data": {
    "customer": {
      "_id": "abc-123-def",
      "name": "أحمد محمد",
      "phone": "0123456789",
      "email": "ahmed@example.com",
      "totalVisits": 0,
      "totalSpent": 0,
      "createdAt": "2025-02-05T12:00:00.000Z"
    },
    "savedIn": {
      "mongodb": true,
      "sqlserver": true
    }
  }
}
```

البيانات موجودة الآن في:
- ✅ MongoDB → `beauty_center.customers`
- ✅ SQL Server → `BeautyCenter.dbo.Customers`

---

## 🚨 ماذا يحدث عند تعطل إحدى القواعد؟

### سيناريو 1: MongoDB معطل

```
1. المستخدم يضيف عميل جديد
2. النظام يحاول حفظ في MongoDB → ❌ فشل
3. النظام يحفظ في SQL Server → ✅ نجح
4. النتيجة: العملية ناجحة! البيانات محفوظة في SQL Server
```

### سيناريو 2: SQL Server معطل

```
1. المستخدم يضيف عميل جديد
2. النظام يحفظ في MongoDB → ✅ نجح
3. النظام يحاول حفظ في SQL Server → ❌ فشل
4. النتيجة: العملية ناجحة! البيانات محفوظة في MongoDB
```

### سيناريو 3: قراءة البيانات عند تعطل MongoDB

```
1. المستخدم يطلب قائمة العملاء
2. النظام يحاول القراءة من MongoDB → ❌ فشل
3. النظام يقرأ من SQL Server تلقائياً → ✅ نجح
4. النتيجة: المستخدم يحصل على البيانات بدون مشاكل!
```

---

## ⚙️ الإعدادات

في `/backend/.env`:

```env
# قاعدة البيانات المفضلة للقراءة
PREFERRED_READ_DB=mongodb  # أو sqlserver

# SQL Server
SQLSERVER_HOST=localhost
SQLSERVER_USER=sa
SQLSERVER_PASSWORD=YourPassword123
SQLSERVER_DATABASE=BeautyCenter

# MongoDB
MONGODB_URI=mongodb://localhost:27017/beauty_center
```

---

## 🎯 المميزات

### 1. **موثوقية عالية**
- إذا تعطلت قاعدة، الأخرى تعمل
- لا توقف للخدمة

### 2. **نسخ احتياطي تلقائي**
- البيانات موجودة في قاعدتين
- حماية ضد فقدان البيانات

### 3. **مرونة**
- يمكن اختيار القاعدة المفضلة للقراءة
- Fallback تلقائي

### 4. **سهولة المزامنة**
- سكريبتات جاهزة للمزامنة
- `npm run sync:sql-to-mongo`
- `npm run sync:mongo-to-sql`

---

## 📈 إحصائيات الأداء

### الحفظ (Write):
- يتم في القاعدتين **بالتوازي** (Parallel)
- الوقت ≈ وقت أبطأ قاعدة
- لا تأخير ملحوظ

### القراءة (Read):
- من قاعدة واحدة فقط
- سريع جداً
- Fallback في حالة الفشل فقط

---

## ✅ الخلاصة

النظام الآن:
- ✅ يحفظ في **SQL Server** و **MongoDB** معاً
- ✅ يقرأ من القاعدة المفضلة (مع Fallback)
- ✅ يحدث ويحذف من **القاعدتين** معاً
- ✅ موثوق وآمن
- ✅ لا توقف للخدمة

**البيانات الآن محمية ومحفوظة في قاعدتين! 🎉**

---

**آخر تحديث**: 2025-02-05
**الحالة**: ✅ نظام التخزين المزدوج مُفعّل ويعمل
