# 📁 خطوات نقل الـ Frontend إلى folder منفصل

## ✅ ما تم إنجازه

تم إنشاء folder `/frontend/` مع الملفات الأساسية:
- ✅ `frontend/package.json`
- ✅ `frontend/vite.config.ts`
- ✅ `frontend/index.html`
- ✅ `frontend/tsconfig.json`
- ✅ `frontend/postcss.config.mjs`

---

## 🔄 الخطوات المتبقية (يدوياً)

### الطريقة 1: نسخ يدوي (سريع)

```bash
# في terminal في الـ root folder

# 1. نسخ src folder كامل
cp -r src frontend/

# 2. تأكيد النسخ
ls frontend/src

# النتيجة: يجب أن ترى:
# app/  config/  context/  services/  styles/  main.tsx
```

### الطريقة 2: استخدام File Explorer (الأسهل)

**Windows:**
1. افتح folder المشروع
2. انسخ folder `src` (Ctrl+C)
3. الصق في `frontend/` (Ctrl+V)

**Mac:**
1. افتح folder المشروع في Finder
2. انسخ folder `src` (Cmd+C)
3. الصق في `frontend/` (Cmd+V)

**Linux:**
```bash
cp -r src frontend/
```

---

## ✅ التحقق من النسخ

بعد النسخ، تأكد من وجود:

```
frontend/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   └── translations.ts
│   ├── config/
│   │   ├── api.config.ts
│   │   └── app.config.ts
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── services/
│   │   ├── api.service.ts
│   │   ├── customer.service.ts
│   │   ├── sale.service.ts
│   │   └── ...
│   ├── styles/
│   │   ├── fonts.css
│   │   ├── index.css
│   │   ├── tailwind.css
│   │   └── theme.css
│   └── main.tsx
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── postcss.config.mjs
```

---

## 🚀 تشغيل الـ Frontend

```bash
cd frontend
npm install
npm run dev
```

✅ يجب أن يعمل على: `http://localhost:5173`

---

## 🔧 إذا حدثت مشاكل

### مشكلة: Module not found

```bash
# تأكد من تثبيت الـ dependencies
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### مشكلة: Cannot find '@/...'

```bash
# تأكد من أن vite.config.ts يحتوي على:
resolve: {
  alias: {
    '@': path.resolve(__dirname, './src'),
  },
}
```

### مشكلة: Cannot connect to backend

```bash
# تأكد من تشغيل Backend
cd backend
npm start

# تأكد من API URL في frontend/src/config/api.config.ts:
export const API_URL = 'http://localhost:5000/api';
```

---

## 🗑️ تنظيف الـ root (اختياري)

بعد التأكد من عمل Frontend، يمكنك حذف الملفات القديمة:

```bash
# ⚠️ فقط بعد التأكد من عمل frontend بنجاح!

# حذف src القديم
rm -rf src/

# حذف الملفات القديمة
rm index.html
rm package.json
rm package-lock.json
rm vite.config.ts
rm tsconfig.json
rm postcss.config.mjs
```

**⚠️ تحذير**: لا تحذف قبل التأكد من عمل `frontend/` بشكل صحيح!

---

## 📊 الهيكل النهائي

```
beauty-center/
│
├── 📁 frontend/          ← كل Frontend هنا ✅
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── 📁 backend/           ← كل Backend هنا ✅
│   ├── config/
│   ├── controllers/
│   └── server.js
│
├── 📁 docs/              ← التوثيق
│   └── ...
│
└── 📄 README.md          ← ملف واحد فقط
```

---

## ✅ قائمة التحقق

- [ ] نسخت `src/` إلى `frontend/src/`
- [ ] فتحت terminal في `frontend/`
- [ ] شغلت `npm install`
- [ ] شغلت `npm run dev`
- [ ] التطبيق يعمل على `http://localhost:5173`
- [ ] Backend شغال على `http://localhost:5000`
- [ ] يمكنني تسجيل الدخول
- [ ] كل الصفحات تعمل

---

## 🎉 بعد التأكد من كل شيء

يمكنك الآن:
1. ✅ حذف الملفات القديمة من root
2. ✅ تحديث `.gitignore`
3. ✅ عمل commit للتغييرات

```bash
git add .
git commit -m "Reorganize: Move frontend to separate folder"
```

---

**الحالة الحالية**: 
- ✅ `frontend/` folder جاهز
- ⏳ ينتظر نسخ `src/` يدوياً
- ✅ `backend/` folder جاهز

**بعد نسخ src/**:
```bash
cd frontend && npm install && npm run dev
```

🚀 **جاهز للانطلاق!**
