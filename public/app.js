/* ═══════════════════════════════════════════
   ARYAN Enterprise Chat — app.js
   ═══════════════════════════════════════════ */

// ── State ──────────────────────────────────
let conversationId  = null;
let isStreaming      = false;
let activeModule     = null;   // { id, icon, name, color }
let sidebarOpen      = true;
let config           = {};

// ── DOM ────────────────────────────────────
const $ = id => document.getElementById(id);
const sidebar     = $('sidebar');
const overlay     = $('overlay');
const menuBtn     = $('menuBtn');
const newChatBtn  = $('newChatBtn');
const messages    = $('messages');
const welcome     = $('welcome');
const msgList     = $('msgList');
const chatInput   = $('chat-input');
const sendBtn     = $('sendBtn');
const sidebarNav  = $('sidebarNav');
const moduleGrid  = $('moduleGrid');
const welcomeSub  = $('welcomeSub');
const tbIcon      = $('tbIcon');
const tbName      = $('tbName');
const tbDesc      = $('tbDesc');
const statusPill  = $('statusPill');
const statusLabel = $('statusLabel');
const activeChip  = $('activeChip');
const apiWarn     = $('apiWarn');

// ── Module Definitions ─────────────────────
const COMPANY_CHILD_IDS = ['dcc','engineering','crm','project','legal'];

const MODULE_META = {
  home:          { icon:'🏠', desc:'راهنمایی کلی پلتفرم',               color:'#c9a227' },
  store:         { icon:'🛒', desc:'استعلام، فاکتور، قیمت لحظه‌ای',     color:'#f97316' },
  customer_club: { icon:'⭐', desc:'VIP، طلایی، نقره‌ای — هر فصل',      color:'#eab308' },
  marketer_club: { icon:'🎯', desc:'کمیسیون ۳۰٪، رتبه فروش',           color:'#06b6d4' },
  exchange:      { icon:'📈', desc:'بازار ARYAN + بین‌الملل + آموزش',   color:'#6366f1' },
  crypto:        { icon:'💎', desc:'توکنومیکس، فاز قیمتی، Burn',        color:'#f59e0b' },
  social:        { icon:'📱', desc:'اینستاگرام + واتس‌اپ + تلگرام',     color:'#ec4899' },
  forum:         { icon:'💬', desc:'اتاق‌های ۲۰۰ نفره، AI Moderation',  color:'#14b8a6' },
  news:          { icon:'📰', desc:'اخبار پلتفرم و بازارها',            color:'#64748b' },
  dcc:           { icon:'📄', desc:'نامه، صورتجلسه، مکاتبات رسمی',      color:'#3b82f6' },
  engineering:   { icon:'🏗', desc:'طراحی ساختمان، سایت، قطعات',        color:'#f59e0b' },
  crm:           { icon:'💼', desc:'مدیریت فروش و مشتریان',             color:'#10b981' },
  project:       { icon:'📊', desc:'MSP، P6، صورت‌وضعیت، گزارش',       color:'#8b5cf6' },
  legal:         { icon:'⚖️', desc:'قرارداد، شکواییه، مشاوره',         color:'#ef4444' },
};

const MODULE_WELCOME = {
  home:   'سلام! من دستیار اصلی پلتفرم ARYAN هستم.\n\nبه کدام بخش راهنمایی نیاز دارید؟',
  dcc:    'سلام! من دستیار سیستم اداری **DCC** هستم.\n\nچه سندی آماده کنیم؟\n• نامه رسمی (درون‌سازمانی / برون‌سازمانی)\n• صورتجلسه\n• گزارش\n• مکاتبات ورودی\n\nنوع سند را بگویید تا شروع کنیم ↓',
  engineering: 'سلام! خدمات مهندسی ARYAN:\n\n**۱. طراحی ساختمان** — معماری + سازه (ETABS، استاندارد 2800)\n**۲. طراحی سایت** — وب‌سایت اختصاصی\n**۳. طراحی قطعات** — صنعتی\n\nکدام خدمت نیاز دارید؟',
  crm:    'سلام! من دستیار **CRM بازرگانی** هستم.\n\nخدمات:\n• تحلیل بازار\n• مدیریت مشتریان\n• ثبت شرکت در پلتفرم (۳ ماه رایگان)\n• پیش‌بینی فروش',
  project: 'سلام! خدمات فنی پروژه:\n\n• **برنامه زمانبندی** (MSP / Primavera P6)\n• **متره و برآورد** از نقشه\n• **صورت‌وضعیت ماهانه**\n• **گزارش پیشرفت** (EV Analysis)',
  legal:  'سلام! خدمات حقوقی ARYAN:\n\n• قرارداد (کار / خرید / مشارکت / پیمانکاری)\n• شکواییه و دادخواست\n• فسخ قرارداد\n• مشاوره حقوقی\n\nچه سندی آماده کنیم؟',
  store:  'سلام! من دستیار **فروشگاه ARYAN** هستم.\n\nخدمات:\n• **قیمت ثابت** — کالاهای مصرفی\n• **استعلام قیمت (RFQ)** — اقلام صنعتی/ساختمانی\n• **قیمت لحظه‌ای** — آهن‌آلات (آهن اصفهان)\n• **محاسبه فاکتور** — نقدی / ARYAN / ترکیبی\n\nچه کالایی نیاز دارید؟',
  customer_club: 'سلام! باشگاه مشتریان ARYAN\n\n⏰ **هفته آخر هر فصل شمسی** — ۷ روز\n\n🥇 VIP | 🥈 طلایی | 🥉 نقره‌ای\n\nکد مشتری خود را وارد کنید تا وضعیت شما را بررسی کنیم:',
  marketer_club: 'سلام! باشگاه بازاریابان\n\n💰 **کمیسیون ۳۰٪** از کارمزد هر فروش (پرداخت آنی)\n⛔ کد تخفیف بازاریاب برای خودش **غیرفعال** است\n\nکد بازاریاب خود را وارد کنید:',
  exchange: 'سلام! صرافی سه‌باکسی ARYAN:\n\n💎 **باکس ARYAN** — ARYAN/USDT و سایر جفت‌ارزها\n🌍 **باکس بین‌المللی** — Binance + TradingView (رمزارز، طلا، نفت)\n📚 **باکس آموزشی** — تحلیل AI\n\nچه سوالی دارید؟',
  crypto: '💎 **ARYAN CRYPTO**\n\n• عرضه کل: **۱۰۰ هزار تریلیون** واحد (ثابت)\n• قیمت ورودی: **$0.000001**\n• هدف فاز ۱: **$1** | هدف فاز ۲: **$10**\n• پشتوانه: حجم معاملات فیزیکی اکوسیستم\n\nچه سوالی درباره توکن ARYAN دارید؟',
  social: 'شبکه اجتماعی ARYAN:\n\n📸 فید (مثل اینستاگرام)\n💬 پیام‌رسان (مثل واتس‌اپ + تلگرام)\n👥 گروه تا ۳۰۰ نفر | کانال\n\n🎁 پاداش ARYAN به ازای هر فالور واقعی',
  forum:  'تالار گفتگوی ARYAN:\n\n🌍 لابی عمومی (∞ نفر)\n🏢 اتاق ARYAN (۲۰۰ نفر)\n🪙 اتاق ارز دیجیتال (۲۰۰ نفر)\n💱 اتاق صرافی (۲۰۰ نفر)\n\n⚖️ سیستم جریمه ۳ مرحله‌ای AI',
  news:   'اخبار پلتفرم، بازارهای مالی و رمزارزها را بپرسید.',
};

// ── Init ────────────────────────────────────
(async () => {
  detectSidebarState();
  try {
    const res = await fetch('/api/config');
    config = await res.json();

    document.title = config.site_title || 'دستیار هوشمند ARYAN';
    if (welcomeSub && config.welcome_message) {
      welcomeSub.innerHTML = config.welcome_message.replace(/\n/g,'<br>');
    }

    if (config.has_api_key) {
      setStatus('online', 'آماده');
    } else {
      setStatus('offline', 'API تنظیم نشده');
      apiWarn.classList.remove('hidden');
    }

    buildNav(config.modules || []);
    buildGrid(config.modules || []);
  } catch {
    setStatus('offline', 'خطا در اتصال');
  }
})();

function detectSidebarState() {
  if (window.innerWidth <= 700) {
    sidebar.classList.add('hidden');
    sidebarOpen = false;
  }
}

// ── Status ──────────────────────────────────
function setStatus(type, label) {
  statusPill.className = 'status-pill ' + type;
  statusLabel.textContent = label;
}

// ── Sidebar Build ────────────────────────────
function buildNav(modules) {
  const map = {};
  modules.forEach(m => map[m.id] = m);

  sidebarNav.innerHTML = '';

  // Standalone modules
  modules
    .filter(m => !COMPANY_CHILD_IDS.includes(m.id) && m.enabled !== false)
    .forEach(mod => sidebarNav.appendChild(makeNavItem(mod)));

  // Company group
  const children = COMPANY_CHILD_IDS
    .map(id => map[id]).filter(m => m && m.enabled !== false);

  if (children.length) {
    const group = document.createElement('div');
    group.className = 'nav-group';

    const trigger = document.createElement('div');
    trigger.className = 'nav-group-trigger';
    trigger.dataset.groupId = 'company';
    trigger.innerHTML = `
      <span class="nav-icon">🏢</span>
      <span class="nav-name">خدمات شرکت‌ها</span>
      <svg class="nav-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <polyline points="9 18 15 12 9 6"/>
      </svg>`;

    const kidList = document.createElement('div');
    kidList.className = 'nav-children';
    kidList.id = 'nav-company';

    children.forEach(m => {
      const item = makeNavItem(m);
      kidList.appendChild(item);
    });

    group.appendChild(trigger);
    group.appendChild(kidList);
    sidebarNav.appendChild(group);

    trigger.addEventListener('click', () => {
      const open = kidList.classList.toggle('open');
      trigger.classList.toggle('open', open);
      trigger.querySelector('.nav-chevron').classList.toggle('open', open);
    });
  }
}

function makeNavItem(mod) {
  const meta = MODULE_META[mod.id] || {};
  const item = document.createElement('div');
  item.className = 'nav-item';
  item.dataset.modId = mod.id;
  item.innerHTML = `
    <span class="nav-icon">${mod.icon || meta.icon || '●'}</span>
    <span class="nav-name">${mod.name}</span>
    <span class="nav-dot" style="background:${mod.color || meta.color || '#c9a227'}"></span>`;
  item.addEventListener('click', () => activateModule(mod));
  return item;
}

// ── Grid Build ──────────────────────────────
function buildGrid(modules) {
  moduleGrid.innerHTML = '';

  const standalone = modules
    .filter(m => !COMPANY_CHILD_IDS.includes(m.id) && m.enabled !== false)
    .slice(0, 8);

  standalone.forEach(mod => {
    const meta = MODULE_META[mod.id] || {};
    const tile = document.createElement('button');
    tile.className = 'module-tile';
    tile.style.setProperty('--tile-color', mod.color || meta.color || '#c9a227');
    tile.innerHTML = `
      <span class="tile-icon">${mod.icon || meta.icon}</span>
      <span class="tile-name">${mod.name}</span>`;
    tile.addEventListener('click', () => activateModule(mod));
    moduleGrid.appendChild(tile);
  });

  // Company tile
  const compTile = document.createElement('button');
  compTile.className = 'module-tile company-tile';
  compTile.style.setProperty('--tile-color', '#10b981');
  compTile.innerHTML = `
    <span class="tile-icon">🏢</span>
    <div>
      <div class="tile-name">خدمات شرکت‌ها</div>
      <div class="tile-sub">DCC · مهندسی · CRM · پروژه · حقوقی</div>
    </div>`;
  compTile.addEventListener('click', () => {
    const kidList = $('nav-company');
    const trigger = sidebarNav.querySelector('[data-group-id="company"]');
    if (kidList) {
      kidList.classList.add('open');
      if (trigger) {
        trigger.classList.add('open');
        trigger.querySelector('.nav-chevron')?.classList.add('open');
      }
    }
    openSidebar();
  });
  moduleGrid.appendChild(compTile);
}

// ── Module Activation ────────────────────────
function activateModule(mod) {
  const meta = MODULE_META[mod.id] || {};
  activeModule = { ...mod, ...meta };

  // Topbar
  tbIcon.textContent = mod.icon || meta.icon || '●';
  tbName.textContent = mod.name;
  tbDesc.textContent = meta.desc || '';

  // Active chip
  activeChip.innerHTML = `<span class="active-mod-chip">${mod.icon || meta.icon} ${mod.name}</span>`;

  // Nav highlight
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.modId === mod.id);
  });

  // Reset chat
  conversationId = null;
  msgList.innerHTML = '';
  welcome.style.display = 'none';

  // Module welcome
  const wText = MODULE_WELCOME[mod.id];
  if (wText) appendAssistant(wText);

  // Close sidebar on mobile
  if (window.innerWidth <= 700) closeSidebar();

  chatInput.focus();
}

// ── Sidebar Toggle ──────────────────────────
function openSidebar() {
  sidebar.classList.remove('hidden');
  sidebar.classList.add('visible');
  overlay.classList.add('show');
  sidebarOpen = true;
}

function closeSidebar() {
  sidebar.classList.add('hidden');
  sidebar.classList.remove('visible');
  overlay.classList.remove('show');
  sidebarOpen = false;
}

menuBtn.addEventListener('click', () => {
  if (window.innerWidth <= 700) {
    sidebarOpen ? closeSidebar() : openSidebar();
  } else {
    // Desktop: toggle width via class
    sidebar.classList.toggle('hidden');
    sidebarOpen = !sidebarOpen;
  }
});

overlay.addEventListener('click', closeSidebar);
newChatBtn.addEventListener('click', resetChat);

// ── Chat Reset ──────────────────────────────
function resetChat() {
  conversationId = null;
  activeModule   = null;
  msgList.innerHTML = '';
  welcome.style.display = 'flex';
  chatInput.value = '';
  autoResize();
  sendBtn.disabled = true;
  tbIcon.textContent = '🤖';
  tbName.textContent = 'دستیار هوشمند ARYAN';
  tbDesc.textContent = 'یک ماژول را انتخاب کنید';
  activeChip.textContent = 'ماژول انتخاب نشده';
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  if (window.innerWidth <= 700) closeSidebar();
}

// ── Input ───────────────────────────────────
chatInput.addEventListener('input', autoResize);
chatInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) send();
  }
});

sendBtn.addEventListener('click', send);

function autoResize() {
  chatInput.style.height = 'auto';
  chatInput.style.height = Math.min(chatInput.scrollHeight, 180) + 'px';
  sendBtn.disabled = chatInput.value.trim() === '' || isStreaming;
}

// ── Messages ────────────────────────────────
function hideWelcome() {
  if (welcome.style.display !== 'none') welcome.style.display = 'none';
}

function appendUser(text) {
  hideWelcome();
  const row = document.createElement('div');
  row.className = 'msg-row user';
  const now = new Date().toLocaleTimeString('fa-IR', { hour:'2-digit', minute:'2-digit' });
  row.innerHTML = `
    <div class="msg-avatar">👤</div>
    <div class="msg-body">
      <div class="msg-bubble">${esc(text).replace(/\n/g,'<br>')}</div>
      <div class="msg-time">${now}</div>
    </div>`;
  msgList.appendChild(row);
  scrollBottom();
}

function appendAssistant(md) {
  hideWelcome();
  const row = document.createElement('div');
  row.className = 'msg-row assistant';
  const now = new Date().toLocaleTimeString('fa-IR', { hour:'2-digit', minute:'2-digit' });
  row.innerHTML = `
    <div class="msg-avatar">A</div>
    <div class="msg-body">
      <div class="msg-bubble">${renderMd(md)}</div>
      <div class="msg-time">${now}</div>
    </div>`;
  msgList.appendChild(row);
  scrollBottom();
  return row.querySelector('.msg-bubble');
}

function createStreamBubble() {
  hideWelcome();
  const row = document.createElement('div');
  row.className = 'msg-row assistant';
  row.innerHTML = `
    <div class="msg-avatar">A</div>
    <div class="msg-body">
      <div class="msg-bubble">
        <div class="typing-anim">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>`;
  msgList.appendChild(row);
  scrollBottom();
  return row.querySelector('.msg-bubble');
}

// ── Send ────────────────────────────────────
async function send() {
  const text = chatInput.value.trim();
  if (!text || isStreaming) return;

  isStreaming = true;
  sendBtn.disabled = true;
  chatInput.value = '';
  autoResize();

  appendUser(text);
  const bubble = createStreamBubble();

  let full = '';
  let firstChunk = true;

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        conversationId,
        moduleId: activeModule?.id || null
      })
    });

    if (!res.ok) throw new Error('http ' + res.status);

    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const d = JSON.parse(line.slice(6));

          if (d.error) {
            bubble.className = 'msg-bubble is-error';
            bubble.innerHTML = d.error;
            break;
          }

          if (d.conversationId) conversationId = d.conversationId;

          if (d.content) {
            if (firstChunk) { bubble.innerHTML = ''; firstChunk = false; }
            full += d.content;
            bubble.innerHTML = renderMd(full);
            bubble.classList.add('streaming-cursor');
            scrollBottom();
          }

          if (d.done) {
            bubble.classList.remove('streaming-cursor');
            break;
          }
        } catch {}
      }
    }
  } catch {
    bubble.className = 'msg-bubble is-error';
    bubble.innerHTML = '❌ خطا در ارتباط. لطفاً دوباره تلاش کنید.';
  } finally {
    bubble.classList.remove('streaming-cursor');
    isStreaming = false;
    sendBtn.disabled = chatInput.value.trim() === '';
    scrollBottom();
  }
}

// ── Markdown ────────────────────────────────
function renderMd(raw) {
  let t = esc(raw);

  // Fenced code blocks
  t = t.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) =>
    `<pre><code class="lang-${lang}">${code.trim()}</code></pre>`);

  // Inline code
  t = t.replace(/`([^`\n]+)`/g, '<code>$1</code>');

  // Headers
  t = t.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  t = t.replace(/^## (.+)$/gm,  '<h2>$1</h2>');
  t = t.replace(/^# (.+)$/gm,   '<h1>$1</h1>');

  // Bold / em
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/\*(.+?)\*/g,     '<em>$1</em>');

  // Horizontal rule
  t = t.replace(/^---$/gm, '<hr>');

  // Blockquote
  t = t.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');

  // Simple table detection
  t = t.replace(/((?:\|.+\|\n)+)/g, tbl => {
    const rows = tbl.trim().split('\n');
    let html = '<table>';
    rows.forEach((row, i) => {
      if (/^\|[-| :]+\|$/.test(row.trim())) return;
      const cells = row.split('|').slice(1, -1);
      const tag = i === 0 ? 'th' : 'td';
      html += '<tr>' + cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('') + '</tr>';
    });
    return html + '</table>';
  });

  // Lists
  t = t.replace(/^[•\-] (.+)$/gm, '<li>$1</li>');
  t = t.replace(/^\d+\. (.+)$/gm,  '<li>$1</li>');

  // Paragraphs (split on double newline)
  const blocks = t.split(/\n{2,}/);
  t = blocks.map(b => {
    b = b.trim();
    if (!b) return '';
    if (/^<(h[1-3]|pre|table|ul|ol|blockquote|hr|li)/.test(b)) {
      if (b.startsWith('<li>')) return `<ul>${b}</ul>`;
      return b;
    }
    // wrap list items that appear inside paragraph blocks
    if (b.includes('<li>')) return `<ul>${b}</ul>`;
    return `<p>${b.replace(/\n/g, '<br>')}</p>`;
  }).join('');

  return t;
}

function esc(s) {
  return s
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

function scrollBottom() {
  messages.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' });
}

// ── Toast ───────────────────────────────────
function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = (type === 'success' ? '✓ ' : '✕ ') + msg;
  $('toasts').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ── Resize ──────────────────────────────────
window.addEventListener('resize', () => {
  if (window.innerWidth > 700) {
    overlay.classList.remove('show');
    if (sidebarOpen) {
      sidebar.classList.remove('hidden');
      sidebar.classList.add('visible');
    }
  }
});
