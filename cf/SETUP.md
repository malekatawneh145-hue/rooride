# ربط rooridejo.com بـ Cloudflare Pages

**مهم**: GitHub Pages يضل شغّال جنب الجديد. ما في تحويل. الناس بتنتقل مع APK جديد على مهلها.

## الخطوة 1: ربط GitHub بـ Cloudflare

1. افتح https://dash.cloudflare.com ← اختار حساب rooridejo.com
2. من الجانب: **Workers & Pages** ← **Create** ← **Pages** ← **Connect to Git**
3. اختار **GitHub** ← سجّل دخول
4. اضغط **Only select repositories** ← اختار **rooride** بس ← **Install & Authorize**

## الخطوة 2: إعدادات المشروع

- **Project name**: `rooride`
- **Production branch**: `main`
- **Build command**: `bash cf/build.sh`
- **Build output directory**: `cf/out`
- اضغط **Save and Deploy**

## الخطوة 3: إعدادات بعد الإنشاء

1. **Settings → Builds & deployments → Preview deployments** ← اختار **None** (أطفيها)
2. **Custom domains** ← أضف:
   - `rooridejo.com`
   - `www.rooridejo.com`

## الخطوة 4: سجلات DNS (Porkbun)

**قبل ربط الجذر** لازم تشيل السجلات المتعارضة:

1. افتح https://porkbun.com ← Domain Management ← rooridejo.com ← DNS
2. **احذف** إذا موجود:
   - أي سجل A أو AAAA على @ (الجذر)
   - أي سجل A أو AAAA على www
   - أي سجل CNAME على * (wildcard)
3. **ما تحذف** سجلات NS (Cloudflare nameservers)

Cloudflare بيضيف السجلات الصح تلقائياً لما تربط Custom domain.

## الخطوة 5: Supabase — إضافة روابط

1. افتح https://supabase.com ← مشروع RooRide ← Authentication ← URL Configuration
2. بـ **Redirect URLs** ← **أضف** (ما تشيل القديم):
   - `https://rooridejo.com/customer/**`
   - `https://rooridejo.com/captain/**`
3. **Site URL** ← **ما تلمسه هلأ** (بيتغير بس بعد ما كل شي يشتغل)

## الرجوع

1. **شيل Custom domain** من Cloudflare Pages ← الموقع بيرجع يشتغل من GitHub Pages بس
2. **شيل Redirect URLs** الجديدة من Supabase إذا مش محتاجهم
3. ما في داعي تشيل مشروع Cloudflare ولا سجلات DNS

## ملاحظات

- الريبو يضل **عام** — لو صار خاص، روابط APK بتوقف (raw.githubusercontent)
- ما بنحط **Custom domain على GitHub Pages** — لأنه بيحوّل القديم
- admin.html بيضل جوا captain/ — قدامه Cloudflare Access
- دالة الإشعارات (push.ts) بتنضاف بـ Supabase Edge Function لاحقاً، الملف جاهز بيقبل العنوانين
