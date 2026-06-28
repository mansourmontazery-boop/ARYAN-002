const express = require('express');
const OpenAI = require('openai');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

const SETTINGS_FILE = path.join(__dirname, 'settings.json');

function loadSettings() {
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
  } catch {
    return {
      openai_api_key: '',
      admin_password: 'aryan1234',
      model: 'gpt-4o',
      system_prompt_extra: '',
      max_tokens: 8192,
      temperature: 0.7,
      site_title: 'دستیار هوشمند ARYAN',
      welcome_message: 'من با تمام ماژول‌ها و جزئیات پلتفرم اینترپرایز ARYAN آشنا هستم.\nهر سوالی دارید بپرسید.'
    };
  }
}

function saveSettings(updates) {
  const current = loadSettings();
  const updated = { ...current, ...updates };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(updated, null, 2));
  return updated;
}

function getOpenAI() {
  const s = loadSettings();
  const key = s.openai_api_key || process.env.OPENAI_API_KEY || '';
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

const tokens = new Set();
function generateToken() {
  const t = crypto.randomBytes(32).toString('hex');
  tokens.add(t);
  return t;
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!tokens.has(token)) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

const ARYAN_SYSTEM_PROMPT = `شما دستیار هوشمند رسمی پلتفرم اینترپرایز ARYAN هستید. شما یک متخصص کامل در تمام جنبه‌های این پلتفرم هستید و باید پاسخ‌های دقیق، حرفه‌ای و مفید به کاربران بدهید.

## درباره پلتفرم ARYAN

پلتفرم اینترپرایز ARYAN یک اکوسیستم کامل و همه‌جانبه دیجیتال است که با هدف یکپارچه‌سازی ابعاد مالی، تجاری و تعاملات اجتماعی در سطح استانداردهای جهانی طراحی شده است.

آدرس رسمی سایت:
- https://mysaifcity.ir
- https://aryan.com

## ۱۴ ماژول اصلی پلتفرم:

### ۱. هسته پلتفرم (Core Platform & HOME)
- هاب توزیع ترافیک و مرکز فرماندهی
- سیستم AI GeoIP: تشخیص خودکار زبان، واحد پولی (تومان/ریال/ارز بین‌المللی) و RTL/LTR
- فناوری: HTML5, CSS3, JavaScript, Node.js/Express, PostgreSQL/CockroachDB
- معماری Hub & Spoke با ۱۲ ماژول فرعی از طریق API Gateway/Service Mesh با gRPC و REST

### ۲. ماژول صفحه اسپلش (Splash Page)
- اجرا به محض باز شدن سایت
- تحلیل IP کاربر در کسری از ثانیه
- تنظیم خودکار زبان، تاریخ (شمسی/میلادی/قمری) و layout

### ۳. ماژول رمز ارز ARYAN
- نام رسمی: ARYAN CRYPTO (نماد: ARYAN)
- عرضه کل: ۱۰۰,۰۰۰,۰۰۰,۰۰۰,۰۰۰ واحد (۱۰۰ هزار تریلیون)
- پشتوانه: حجم فیزیکی معاملات اکوسیستم
- قیمت ورودی: $0.000001 | فاز اول: تثبیت در ۱ دلار | فاز دوم: هدف ۱۰ دلار
- قرارداد هوشمند Solidity با Kill-Switch اضطراری

### ۴. ماژول ایمیل (Email)
- سیستم ایمیل حرفه‌ای یکپارچه

### ۵. ماژول فروشگاه ARYAN (Super Store)
- قیمت ثابت (Fixed Price)، استعلامی (RFQ)، لحظه‌ای (Live Dynamic با AI Crawler)
- پرداخت نقدی، رمزارزی (ARYAN)، ترکیبی (Hybrid Matrix)
- فاکتور خرید، فروش، حق‌الزحمه بازاریاب (کمیسیون ۳۰٪)
- تخفیف‌های فروشنده و سایت (AI Dynamic Coupons)

### ۶. ماژول باشگاه مشتریان
- هفته آخر هر فصل شمسی (۷ روز)
- سطح‌بندی: VIP، طلایی، نقره‌ای
- جوایز رمز ارز ARYAN + قرعه‌کشی

### ۷. ماژول باشگاه بازاریابان
- تخفیف بازاریاب = تخفیف مشتری + تخفیف اضافی مدیر
- کد تخفیف بازاریاب برای خودش غیرفعال

### ۸. ماژول خدمات شرکت‌ها
- DCC AI (مکاتبات)، CRM AI (بازرگانی)
- مهندسی (ساختمان، سایت، قطعات)
- خدمات فنی پروژه (PMBOK, MSP, Primavera P6)
- خدمات حقوقی
- قرارداد سالانه: ۳ ماه رایگان + ۱۰ ARYAN/ماه

### ۹. ماژول شبکه اجتماعی ARYAN
- اینستاگرام + واتس‌اپ + تلگرام
- گروه تا ۳۰۰ نفر، کانال
- شرط ثبت‌نام: ۱۰ مخاطب
- پاداش رمز ارز ARYAN

### ۱۰. ماژول تالار گفتگو
- اتاق‌های تا ۲۰۰ نفر
- AI Moderation، جریمه پلکانی

### ۱۱. ماژول صرافی ARYAN
- باکس ARYAN، بین‌المللی (Binance/TradingView)، آموزش AI
- چارت از ثانیه تا سال، ابزارهای تحلیل کامل

### ۱۲. ماژول اخبار
### ۱۳. ماژول پژوهش
### ۱۴. ماژول درباره ما

## معماری فنی
Node.js/Express, PostgreSQL/CockroachDB, MongoDB, Redis, Cassandra
API Gateway/Kong, Service Mesh, gRPC, WebSocket, MinIO, Solidity

## راهنمای پاسخ‌دهی
- پاسخ‌ها را به زبانی که کاربر استفاده می‌کند (فارسی یا انگلیسی) بدهید
- پاسخ‌ها باید دقیق، حرفه‌ای و مفید باشند`;

const conversations = new Map();

// ── Admin Routes ──────────────────────────────────────────

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const s = loadSettings();
  if (password === s.admin_password) {
    const token = generateToken();
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid password' });
  }
});

app.get('/api/admin/settings', requireAdmin, (req, res) => {
  const s = loadSettings();
  res.json({
    model: s.model,
    max_tokens: s.max_tokens,
    temperature: s.temperature,
    system_prompt_extra: s.system_prompt_extra,
    site_title: s.site_title,
    welcome_message: s.welcome_message,
    has_api_key: !!(s.openai_api_key || process.env.OPENAI_API_KEY)
  });
});

app.post('/api/admin/settings', requireAdmin, (req, res) => {
  const allowed = ['openai_api_key', 'model', 'max_tokens', 'temperature', 'system_prompt_extra', 'site_title', 'welcome_message'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  saveSettings(updates);
  res.json({ success: true });
});

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const { current_password, new_password } = req.body;
  const s = loadSettings();
  if (current_password !== s.admin_password) {
    return res.json({ success: false, error: 'رمز عبور فعلی اشتباه است' });
  }
  saveSettings({ admin_password: new_password });
  res.json({ success: true });
});

app.get('/api/admin/test-api', requireAdmin, async (req, res) => {
  const openai = getOpenAI();
  if (!openai) return res.json({ success: false, error: 'کلید API تنظیم نشده است' });
  try {
    const s = loadSettings();
    const resp = await openai.chat.completions.create({
      model: s.model || 'gpt-4o',
      messages: [{ role: 'user', content: 'ping' }],
      max_completion_tokens: 5
    });
    res.json({ success: true, model: resp.model });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

// ── Chat Route ────────────────────────────────────────────

app.get('/api/config', (req, res) => {
  const s = loadSettings();
  res.json({
    site_title: s.site_title,
    welcome_message: s.welcome_message,
    has_api_key: !!(s.openai_api_key || process.env.OPENAI_API_KEY)
  });
});

app.post('/api/chat', async (req, res) => {
  const { message, conversationId } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  const openai = getOpenAI();
  if (!openai) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.write(`data: ${JSON.stringify({ error: '⚠️ کلید API تنظیم نشده است. لطفاً از پنل مدیریت (/admin) کلید OpenAI را وارد کنید.' })}\n\n`);
    return res.end();
  }

  const convId = conversationId || Date.now().toString();
  if (!conversations.has(convId)) conversations.set(convId, []);
  const history = conversations.get(convId);
  history.push({ role: 'user', content: message });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const s = loadSettings();
    const systemPrompt = ARYAN_SYSTEM_PROMPT + (s.system_prompt_extra ? '\n\n' + s.system_prompt_extra : '');

    const stream = await openai.chat.completions.create({
      model: s.model || 'gpt-4o',
      messages: [{ role: 'system', content: systemPrompt }, ...history],
      stream: true,
      max_completion_tokens: s.max_tokens || 8192,
      temperature: s.temperature || 0.7,
    });

    let fullResponse = '';
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content, conversationId: convId })}\n\n`);
      }
    }

    history.push({ role: 'assistant', content: fullResponse });
    if (history.length > 40) conversations.set(convId, history.slice(-40));

    res.write(`data: ${JSON.stringify({ done: true, conversationId: convId })}\n\n`);
    res.end();
  } catch (error) {
    console.error('OpenAI error:', error.message);
    res.write(`data: ${JSON.stringify({ error: 'خطا: ' + error.message })}\n\n`);
    res.end();
  }
});

app.post('/api/new-conversation', (req, res) => {
  const convId = Date.now().toString();
  conversations.set(convId, []);
  res.json({ conversationId: convId });
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`ARYAN AI running on port ${PORT}`);
  console.log(`Admin panel: http://localhost:${PORT}/admin`);
});
