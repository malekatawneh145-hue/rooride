# ربط rooridejo.com بـ Cloudflare Pages

**مهم**: GitHub Pages يضل شغّال جنبه. ما في تحويل. الناس بتنتقل مع APK جديد.

## الخطوة 1: صوّر سجلات DNS الحالية (قبل أي شي)

1. افتح https://dash.cloudflare.com ← اختار حساب rooridejo.com
2. روح على **DNS** ← **Records**
3. صوّر كل السجلات (screenshot) — خصوصاً MX وTXT
4. احفظ الصور عندك — إذا صار مشكلة بنرجع منها

## الخطوة 2: ربط GitHub بـ Cloudflare

1. افتح https://dash.cloudflare.com ← اختار حساب rooridejo.com
2. من الجانب: **Workers & Pages** ← **Create** ← **Pages** ← **Connect to Git**
3. اختار **GitHub** ← سجّل دخول
4. **مهم جداً**: اضغط **Only select repositories** ← اختار **rooride** بس ← **Install & Authorize**

## الخطوة 3: المشروع الأول — الموقع الرئيسي (rooridejo.com)

- **Project name**: `rooride`
- **Production branch**: `domain-cloudflare`
- **Build command**: `bash cf/build.sh`
- **Build output directory**: `cf/out`
- **قبل ما تكبس Save**: إذا في خيار Preview deployments ← اختار **None**
- اضغط **Save and Deploy**
- بعد الإنشاء: **Settings → Builds & deployments → Preview deployments** ← تأكد إنها **None**

### Custom domain للمشروع الأول:
1. **Custom domains** ← أضف: `rooridejo.com`
2. Cloudflare بيضيف سجل DNS تلقائياً

### www → تحويل للجذر:
1. بـ Cloudflare ← **Rules** ← **Redirect Rules** ← أضف قاعدة:
   - Rule name: `www to root`
   - **When**: Field = Hostname, Operator = equals, Value = `www.rooridejo.com`
   - **Then**: Type = Dynamic, Expression = `https://rooridejo.com${http.request.uri.path}`
   - **Preserve query string**: ✅ (مهم لروابط المشاركة و?promo=)
   - Status: 301
2. بـ **DNS**: أضف سجل — Type: `AAAA`, Name: `www`, Content: `100::`, Proxy status: **Proxied**

## الخطوة 4: المشروع الثاني — الإدارة والشحن (admin.rooridejo.com)

- **Project name**: `rooride-admin`
- **Production branch**: `domain-cloudflare`
- **Build command**: `CF_SITE=admin bash cf/build.sh`
- **Build output directory**: `cf/out`
- **Preview deployments**: **None**
- **Custom domains** ← أضف: `admin.rooridejo.com`

## الخطوة 5: سجلات DNS

**السجلات بتتعدّل بـ Cloudflare (مش Porkbun)** — الـ nameservers عند Cloudflare.

**ما تحذف** سجلات MX (للإيميل) أو TXT (للتحقق) بدون ما تتأكد إنها مش مستعملة (الصور من الخطوة 1 مرجعك).

**سجلات بتتعارض مع Custom domain** (احذفها إذا موجودة):
- أي سجل A أو AAAA على `@` (الجذر) — بيتعارض مع CF Pages
- أي سجل CNAME على `*` (wildcard)

Cloudflare Pages بيضيف السجلات الصح تلقائياً لما تربط Custom domain.

## الخطوة 6: Supabase — إضافة روابط

1. افتح https://supabase.com ← مشروع RooRide ← Authentication ← URL Configuration
2. بـ **Redirect URLs** ← **أضف** (ما تشيل القديم):
   - `https://rooridejo.com/customer/**`
   - `https://rooridejo.com/captain/**`
   - `https://admin.rooridejo.com/**`
3. **Site URL** ← **ما تلمسه** (بيتغير بس بعد ما كل شي يشتغل ويتأكد)

## الرجوع

1. **شيل Custom domain** من كل مشروع CF Pages ← الموقع بيرجع يشتغل من GitHub Pages بس
2. **شيل Redirect URLs** الجديدة من Supabase
3. ما في داعي تشيل مشاريع Cloudflare ولا سجلات DNS

## ملاحظات

- الريبو يضل **عام** — لو صار خاص، روابط APK بتوقف (raw.githubusercontent)
- ما بنحط **Custom domain على GitHub Pages** — لأنه بيحوّل القديم
- admin.html ما بينتشر على الموقع الرئيسي (محذوف من البناء)
- دالة الإشعارات (push.ts) بتنضاف بـ Supabase Edge Function لاحقاً
- Cloudflare Access على admin.rooridejo.com ← بيتفعّل لاحقاً
