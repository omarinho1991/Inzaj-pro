# تعليمات البناء والنشر

## 📦 البناء من المصدر

### 1. تثبيت التبعيات

```bash
npm install
```

### 2. البناء للإنتاج

```bash
npm run build
```

سيتم إنشاء مجلد `dist/` يحتوي على جميع الملفات المطلوبة.

## 📂 محتويات مجلد dist

```
dist/
├── index.html                      # الملف الرئيسي للتطبيق
├── كيفية_الاستخدام.html            # دليل الاستخدام التفاعلي
├── README.txt                      # تعليمات نصية
├── ملاحظات_هامة.txt                # ملاحظات سريعة
└── assets/
    ├── index-[hash].css           # جميع الأنماط (Tailwind CSS)
    └── index-[hash].js            # جميع المكتبات والكود
```

## 🎯 النشر

### الخيار 1: نشر على USB

```bash
# انسخ محتويات dist إلى USB
cp -r dist/* /path/to/usb/

# يمكن الآن فتح index.html من أي جهاز
```

### الخيار 2: نشر على شبكة داخلية

```bash
# انسخ إلى دليل الويب
cp -r dist/* /var/www/html/injaz/

# الوصول عبر المتصفح
# http://your-server/injaz/
```

### الخيار 3: نشر على جهاز محلي

```bash
# ببساطة افتح dist/index.html في أي متصفح
# لا يحتاج لخادم!
```

## 🔍 التحقق من البناء

### التحقق من حجم الملفات:

```bash
du -sh dist/
# المتوقع: حوالي 900 KB
```

### التحقق من محتويات JavaScript:

```bash
cd dist/assets
grep -o "react" index-*.js | wc -l        # يجب > 50
grep -o "lucide" index-*.js | wc -l       # يجب > 0
grep -o "xlsx" index-*.js | wc -l         # يجب > 10
grep -o "recharts" index-*.js | wc -l     # يجب > 30
```

### التحقق من عدم وجود روابط خارجية:

```bash
cd dist
grep -r "http://" .
grep -r "https://" .
grep -r "cdn" .
# يجب ألا تظهر نتائج (باستثناء الروابط في ملفات التوثيق)
```

## 🧪 اختبار العمل بدون إنترنت

### الطريقة 1: قطع الاتصال
1. افصل الإنترنت
2. افتح `dist/index.html`
3. تحقق من عمل جميع الميزات

### الطريقة 2: DevTools
1. افتح Developer Tools (F12)
2. اذهب إلى Network tab
3. فعّل "Offline" mode
4. أعد تحميل الصفحة
5. يجب أن يعمل التطبيق

### الطريقة 3: Python Server
```bash
cd dist
python3 -m http.server 8000
# افتح http://localhost:8000
# ثم افصل الإنترنت واختبر
```

## 📊 حجم المكتبات في البناء النهائي

| المكتبة | الحجم (تقريبي) |
|---------|----------------|
| React + ReactDOM | ~45 KB |
| Lucide React | ~180 KB |
| Recharts | ~230 KB |
| XLSX | ~320 KB |
| Tailwind CSS | ~23 KB |
| كود التطبيق | ~65 KB |
| **المجموع (غير مضغوط)** | **~863 KB** |
| **المجموع (gzip)** | **~270 KB** |

## 🔧 تخصيص البناء

### تغيير المنفذ في وضع التطوير:

```js
// vite.config.ts
export default defineConfig({
  server: {
    port: 8080,  // غيّر المنفذ هنا
  }
})
```

### تغيير المسار الأساسي:

```js
// vite.config.ts
export default defineConfig({
  base: '/subfolder/',  // للنشر في مجلد فرعي
})
```

### تقسيم الحزمة:

```js
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'charts': ['recharts'],
          'icons': ['lucide-react'],
        }
      }
    }
  }
})
```

## 🚀 سكريبتات npm المتاحة

```bash
# تشغيل وضع التطوير
npm run dev

# بناء للإنتاج
npm run build

# معاينة البناء
npm run preview

# فحص الأخطاء (TypeScript)
npm run lint
```

## 🔄 تحديث التطبيق

عند إجراء تحديثات:

1. عدّل الكود في `src/`
2. شغّل `npm run build`
3. انسخ محتويات `dist/` الجديدة
4. استبدل الملفات القديمة
5. امسح الـ cache في المتصفح (Ctrl+F5)

## 📝 ملاحظات مهمة

### ✅ يجب:
- نسخ مجلد `assets/` بالكامل مع `index.html`
- الحفاظ على بنية المجلدات
- استخدام متصفح حديث

### ❌ لا يجب:
- فصل ملفات assets عن index.html
- مسح بيانات المتصفح (ستفقد البيانات المحفوظة)
- استخدام وضع التصفح الخاص (Incognito)

## 🔐 الأمان

- كلمة المرور الافتراضية: `123456`
- لتغيير كلمة المرور، عدّل `src/context/AppContext.tsx`:

```typescript
const DEMO_PASSWORD = 'كلمة_المرور_الجديدة';
```

ثم أعد البناء.

## 📞 الدعم

للمشاكل أو الأسئلة:
1. راجع [DEPLOYMENT.md](DEPLOYMENT.md)
2. راجع [OFFLINE-VERIFICATION.md](OFFLINE-VERIFICATION.md)
3. افتح issue في المستودع

## 📚 ملفات توثيق إضافية

- **README.md** - نظرة عامة على المشروع
- **DEPLOYMENT.md** - دليل النشر الشامل
- **OFFLINE-VERIFICATION.md** - التحقق من العمل بدون إنترنت
- **dist/README.txt** - تعليمات للمستخدم النهائي
- **dist/كيفية_الاستخدام.html** - دليل تفاعلي

---

✨ تم البناء بنجاح - التطبيق جاهز للعمل بدون إنترنت!
