# تطبيق العملات والطقس (Front-End)

تطبيق HTML/CSS/JS عادي (من غير أي مكتبات ولا build). بيجيب أسعار العملات والطقس live من APIs مجانية، ومحتاج إنترنت.

## إيه اللي موجود
- تبويب **العملات**: تحويل بين أي عملتين، سعر لحظي، جدول أسعار مقابل الجنيه المصري، ورسم بياني (أسبوع / شهر / سنة).
- تبويب **الطقس**: بحث عن أي مدينة، درجة الحرارة والإحساس والرطوبة والرياح، توقعات 7 أيام، وتفاصيل الساعات.
- تبويب **المفضلة**: أزواج العملات والمدن اللي بتحبها، محفوظة في المتصفح.

## الـAPIs المستخدمة (مجانية ومش محتاجة مفتاح)
- أسعار العملات: open.er-api.com
- تاريخ العملات للرسم البياني: currency-api على jsDelivr
- الطقس والبحث عن المدن: open-meteo.com

## التشغيل
- أسهل طريقة: افتح `index.html` بدبل كليك في المتصفح.
- أو من الـTerminal: `npx serve .` وبعدين افتح اللينك اللي هيطلع.

## ملاحظات
- مفيش سيرفر ولا داتابيز ولا دفع. المفضلة بتتحفظ في localStorage بتاع المتصفح.
- لو الـAPI مش راضي يشتغل (مثلاً النت واقف)، الرسالة بتظهر في الصفحة.

## الرفع على GitHub
1. اعمل حساب على github.com، وبعدين اضغط **New repository**.
2. اسم الريبو: `currency-weather` — خليه Public — **Create repository**.
3. في صفحة الريبو اضغط **uploading an existing file**.
4. اسحب الملفات الأربعة (`index.html`, `app.js`, `style.css`, `README.md`) من الفولدر عندك، وبعدين **Commit changes**.
5. لو بتحب من الـTerminal:
   ```
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/currency-weather.git
   git push -u origin main
   ```

## النشر على Vercel
1. افتح vercel.com واضغط **Sign up** → **Continue with GitHub**.
2. **Add New** → **Project** → اختار الريبو → **Import**.
3. Framework Preset: **Other**. Build Command: سيبها فاضية (Override وامسحها). Output Directory: `.` (نقطة).
4. اضغط **Deploy**. بعد نص دقيقة هيطلعلك لينك زي `currency-weather.vercel.app`.
5. أي push جديد على GitHub بينشر نسخة جديدة لوحده.
