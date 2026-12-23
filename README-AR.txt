بوابة التقديم ULTIMATE CRAFT SMP

إعدادات Netlify:
Build command: npm run build
Publish directory: dist
Functions directory: netlify/functions

متغيرات البيئة المطلوبة في Netlify:
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
DISCORD_WEBHOOK_URL

ضع القيم الحقيقية في Netlify فقط. لا تضع مفاتيح Supabase أو رابط Discord Webhook في GitHub أو داخل ملفات المشروع.

قاعدة البيانات:
يجب أن يحتوي public.applications على الأعمدة:
gamertag, platform, discord_username, reason, status, created_at

بعد إضافة أو تعديل متغيرات البيئة، أعد تشغيل Deploy.

طريقة النشر:
ارفع محتويات هذا المجلد إلى مستودع GitHub، ثم اربط المستودع بـ Netlify.
لا يكفي رفع مجلد dist وحده، لأن المشروع يحتاج Netlify Function لمعالجة الطلبات.