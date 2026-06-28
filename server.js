const express = require('express');
const OpenAI = require('openai');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const MODULES = require('./modules.js');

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
      welcome_message: 'سلام! من دستیار هوشمند پلتفرم ARYAN هستم.\nیک ماژول را از منوی کناری انتخاب کنید تا شروع کنیم.',
      module_permissions: {}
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

// پرامپت پایه پلتفرم
const BASE_PROMPT = `شما دستیار هوشمند رسمی پلتفرم اینترپرایز ARYAN هستید.
آدرس: mysaifcity.ir | aryan.com
پلتفرم دارای ۱۴ ماژول است: هسته، رمز ارز ARYAN، ایمیل، فروشگاه، باشگاه مشتریان، باشگاه بازاریابان، خدمات شرکت‌ها (DCC/مهندسی/CRM/پروژه/حقوقی)، شبکه اجتماعی، تالار گفتگو، صرافی، اخبار، پژوهش، درباره ما.
پاسخ‌ها را به زبان کاربر (فارسی/انگلیسی) بدهید. دقیق، حرفه‌ای و گام‌به‌گام راهنمایی کنید.`;

const conversations = new Map();

// ── Admin Routes ──────────────────────────────────────────

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const s = loadSettings();
  if (password === s.admin_password) {
    res.json({ token: generateToken() });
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
    module_permissions: s.module_permissions || {},
    has_api_key: !!(s.openai_api_key || process.env.OPENAI_API_KEY)
  });
});

app.post('/api/admin/settings', requireAdmin, (req, res) => {
  const allowed = ['openai_api_key','model','max_tokens','temperature','system_prompt_extra','site_title','welcome_message','module_permissions'];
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

// ── Public API ────────────────────────────────────────────

app.get('/api/config', (req, res) => {
  const s = loadSettings();
  const moduleList = Object.values(MODULES).map(m => ({
    id: m.id, icon: m.icon, name: m.name, color: m.color,
    enabled: s.module_permissions?.[m.id] !== false
  }));
  res.json({
    site_title: s.site_title,
    welcome_message: s.welcome_message,
    has_api_key: !!(s.openai_api_key || process.env.OPENAI_API_KEY),
    modules: moduleList
  });
});

app.post('/api/chat', async (req, res) => {
  const { message, conversationId, moduleId } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });

  const openai = getOpenAI();
  if (!openai) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.write(`data: ${JSON.stringify({ error: '⚠️ کلید API تنظیم نشده. از پنل مدیریت (/admin) کلید OpenAI را وارد کنید.' })}\n\n`);
    return res.end();
  }

  const s = loadSettings();
  const convId = conversationId || Date.now().toString();
  if (!conversations.has(convId)) conversations.set(convId, []);
  const history = conversations.get(convId);
  history.push({ role: 'user', content: message });

  // ساخت سیستم‌پرامپت بر اساس ماژول انتخابی
  let systemPrompt = BASE_PROMPT;
  if (moduleId && MODULES[moduleId]) {
    const mod = MODULES[moduleId];
    systemPrompt = `${BASE_PROMPT}\n\n## ماژول فعال: ${mod.name}\n\n${mod.prompt}`;
  }
  if (s.system_prompt_extra) {
    systemPrompt += '\n\n## دستورالعمل اضافی:\n' + s.system_prompt_extra;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const stream = await openai.chat.completions.create({
      model: s.model || 'gpt-4o',
      messages: [{ role: 'system', content: systemPrompt }, ...history],
      stream: true,
      max_completion_tokens: s.max_tokens || 8192,
      temperature: s.temperature ?? 0.7,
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

app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`ARYAN AI running on port ${PORT}`);
});
