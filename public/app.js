// ─── State ────────────────────────────────────────────────
let conversationId = null;
let isStreaming = false;
let activeModuleId = null;   // ID ماژول انتخاب شده
let activeModuleName = '';
let siteConfig = {};

// ─── DOM refs ─────────────────────────────────────────────
const messagesContainer = document.getElementById('messagesContainer');
const messagesList = document.getElementById('messagesList');
const welcomeScreen = document.getElementById('welcomeScreen');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const newChatBtn = document.getElementById('newChatBtn');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const moduleNav = document.getElementById('moduleNav');
const moduleCardsGrid = document.getElementById('moduleCardsGrid');
const headerModuleIcon = document.getElementById('headerModuleIcon');
const headerModuleName = document.getElementById('headerModuleName');
const headerModuleDesc = document.getElementById('headerModuleDesc');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const activeModuleHint = document.getElementById('activeModuleHint');
const welcomeSubtitle = document.getElementById('welcomeSubtitle');

// ─── Init ─────────────────────────────────────────────────
(async function init() {
  try {
    const res = await fetch('/api/config');
    siteConfig = await res.json();

    document.title = siteConfig.site_title || 'دستیار هوشمند ARYAN';
    if (welcomeSubtitle && siteConfig.welcome_message) {
      welcomeSubtitle.innerHTML = siteConfig.welcome_message.replace(/\n/g, '<br>');
    }

    if (siteConfig.has_api_key) {
      statusDot.className = 'status-dot online';
      statusText.textContent = 'متصل';
    } else {
      statusDot.className = 'status-dot error';
      statusText.textContent = 'API تنظیم نشده';
      showNoApiBanner();
    }

    buildSidebar(siteConfig.modules || []);
    buildModuleCards(siteConfig.modules || []);
  } catch (e) {
    statusText.textContent = 'خطا در اتصال';
  }
})();

// ─── Sidebar builder ──────────────────────────────────────
const MODULE_GROUPS = {
  company: {
    label: 'خدمات شرکت‌ها',
    icon: '🏢',
    color: '#10b981',
    children: ['dcc','engineering','crm','project','legal']
  }
};

const PARENT_IDS = ['dcc','engineering','crm','project','legal'];

function buildSidebar(modules) {
  const map = {};
  modules.forEach(m => map[m.id] = m);

  moduleNav.innerHTML = '';

  // ماژول‌های مستقل
  const standalone = modules.filter(m => !PARENT_IDS.includes(m.id) && m.enabled !== false);
  standalone.forEach(mod => {
    const el = buildModuleItem(mod);
    moduleNav.appendChild(el);
  });

  // گروه خدمات شرکت‌ها
  const companyChildren = ['dcc','engineering','crm','project','legal']
    .map(id => map[id]).filter(Boolean).filter(m => m.enabled !== false);

  if (companyChildren.length > 0) {
    const group = document.createElement('div');
    group.className = 'module-group';

    const header = document.createElement('div');
    header.className = 'module-group-header';
    header.innerHTML = `
      <span class="mod-icon">🏢</span>
      <span class="mod-name">خدمات شرکت‌ها</span>
      <span class="mod-arrow" id="companyArrow">▶</span>
    `;
    group.appendChild(header);

    const subList = document.createElement('div');
    subList.className = 'module-sub-list';
    subList.id = 'company-sub';

    companyChildren.forEach(mod => {
      const sub = document.createElement('div');
      sub.className = 'module-sub-item';
      sub.dataset.moduleId = mod.id;
      sub.innerHTML = `<span>${mod.icon}</span><span>${mod.name}</span>`;
      sub.addEventListener('click', () => activateModule(mod));
      subList.appendChild(sub);
    });

    group.appendChild(subList);

    let subOpen = false;
    header.addEventListener('click', () => {
      subOpen = !subOpen;
      subList.classList.toggle('open', subOpen);
      document.getElementById('companyArrow').classList.toggle('open', subOpen);
      header.classList.toggle('active', subOpen);
    });

    moduleNav.appendChild(group);
  }
}

function buildModuleItem(mod) {
  const el = document.createElement('div');
  el.className = 'module-group-header';
  el.dataset.moduleId = mod.id;
  el.innerHTML = `
    <span class="mod-icon">${mod.icon}</span>
    <span class="mod-name">${mod.name}</span>
    <span class="mod-dot" style="background:${mod.color || '#c9a227'}"></span>
  `;
  el.addEventListener('click', () => activateModule(mod));
  return el;
}

function buildModuleCards(modules) {
  if (!moduleCardsGrid) return;
  moduleCardsGrid.innerHTML = '';

  // کارت‌های اصلی (بدون زیرماژول‌ها)
  const show = modules.filter(m => !PARENT_IDS.includes(m.id) && m.enabled !== false).slice(0, 8);
  show.forEach(mod => {
    const btn = document.createElement('button');
    btn.className = 'module-card-btn';
    btn.innerHTML = `<span class="module-card-icon">${mod.icon}</span><span>${mod.name}</span>`;
    btn.style.borderColor = 'transparent';
    btn.addEventListener('mouseenter', () => btn.style.borderColor = mod.color || '#c9a227');
    btn.addEventListener('mouseleave', () => btn.style.borderColor = 'transparent');
    btn.addEventListener('click', () => activateModule(mod));
    moduleCardsGrid.appendChild(btn);
  });

  // کارت گروه خدمات
  const companyBtn = document.createElement('button');
  companyBtn.className = 'module-card-btn';
  companyBtn.innerHTML = `<span class="module-card-icon">🏢</span><span>خدمات شرکت‌ها</span>`;
  companyBtn.addEventListener('click', () => {
    // باز کردن زیرماژول‌ها در سایدبار
    const sub = document.getElementById('company-sub');
    const arrow = document.getElementById('companyArrow');
    if (sub) {
      sub.classList.add('open');
      if (arrow) { arrow.classList.add('open'); }
    }
    if (window.innerWidth <= 768) sidebar.classList.remove('collapsed');
  });
  moduleCardsGrid.appendChild(companyBtn);
}

// ─── Module Activation ────────────────────────────────────
function activateModule(mod) {
  activeModuleId = mod.id;
  activeModuleName = mod.name;

  // هدر
  headerModuleIcon.textContent = mod.icon;
  headerModuleName.textContent = mod.name;
  headerModuleDesc.textContent = getModuleDesc(mod.id);
  activeModuleHint.textContent = mod.name;

  // سایدبار
  document.querySelectorAll('.module-group-header, .module-sub-item').forEach(el => el.classList.remove('active'));
  const activeEl = document.querySelector(`[data-module-id="${mod.id}"]`);
  if (activeEl) activeEl.classList.add('active');

  // ریست گفتگو
  conversationId = null;
  messagesList.innerHTML = '';
  welcomeScreen.style.display = 'none';

  // پیام خوش‌آمد ماژول
  showModuleWelcome(mod);

  // بستن سایدبار موبایل
  if (window.innerWidth <= 768) sidebar.classList.add('collapsed');

  messageInput.focus();
}

function getModuleDesc(id) {
  const descs = {
    home: 'راهنمایی کلی پلتفرم',
    dcc: 'تهیه نامه، صورتجلسه، گزارش',
    engineering: 'طراحی ساختمان، سایت، قطعات',
    crm: 'مدیریت فروش و مشتریان',
    project: 'برنامه‌ریزی، صورت‌وضعیت، گزارش',
    legal: 'قرارداد، شکواییه، دادخواست',
    store: 'جستجو و استعلام قیمت کالا',
    customer_club: 'بررسی سطح و مزایای باشگاه',
    marketer_club: 'محاسبه کمیسیون و سطح فروش',
    exchange: 'اطلاعات بازار و ترید',
    crypto: 'اطلاعات رمز ارز ARYAN',
    social: 'راهنمای شبکه اجتماعی',
    forum: 'راهنمای تالار گفتگو',
    news: 'اخبار پلتفرم و بازار',
  };
  return descs[id] || 'دستیار هوشمند';
}

const MODULE_WELCOMES = {
  dcc: 'سلام! من دستیار سیستم اداری DCC هستم.\n\nمی‌توانم کمک کنم:\n• **نامه** رسمی (درون‌سازمانی / برون‌سازمانی) تهیه کنید\n• **صورتجلسه** بنویسید\n• **گزارش** آماده کنید\n• **مکاتبات ورودی** را ثبت و ارجاع دهید\n\nچه نوع سندی نیاز دارید؟',
  engineering: 'سلام! من دستیار مهندسی ARYAN هستم.\n\nخدمات موجود:\n• **طراحی ساختمان** (معماری + سازه)\n• **طراحی سایت** (وب‌سایت اختصاصی)\n• **طراحی قطعات** صنعتی\n\nکدام خدمت نیاز دارید؟',
  project: 'سلام! من دستیار خدمات فنی پروژه هستم.\n\nخدمات:\n• **برنامه زمانبندی** (MSP / Primavera P6)\n• **متره و برآورد** از نقشه\n• **اسناد مناقصه**\n• **صورت‌وضعیت ماهانه**\n• **گزارشات پیشرفت**\n\nچه خدمتی نیاز دارید؟',
  crm: 'سلام! من دستیار بازرگانی CRM هستم.\n\nمی‌توانم کمک کنم:\n• **تحلیل بازار** و نقاط فروش\n• **مدیریت مشتریان** و سوابق\n• **ثبت شرکت** در پلتفرم\n• **پیش‌بینی فروش**\n\nچه موضوعی را بررسی کنیم؟',
  legal: 'سلام! من دستیار حقوقی ARYAN هستم.\n\nخدمات:\n• **تهیه قرارداد** (کار، خرید، مشارکت، پیمانکاری)\n• **شکواییه** و دادخواست\n• **فسخ قرارداد**\n• **مشاوره حقوقی**\n\nچه سندی نیاز دارید؟',
  store: 'سلام! من دستیار فروشگاه ARYAN هستم.\n\nمی‌توانم کمک کنم:\n• **جستجوی کالا** و بررسی موجودی\n• **استعلام قیمت** برای کالاهای صنعتی (RFQ)\n• **قیمت لحظه‌ای** آهن‌آلات\n• **محاسبه فاکتور** (نقدی / ARYAN / ترکیبی)\n\nچه کالایی نیاز دارید؟',
  customer_club: 'سلام! من دستیار باشگاه مشتریان ARYAN هستم.\n\nباشگاه مشتریان در **هفته آخر هر فصل** برگزار می‌شود.\n\nسطح‌بندی: 🥇 VIP | 🥈 طلایی | 🥉 نقره‌ای\n\nکد مشتری خود را وارد کنید تا وضعیت و مزایای شما را بررسی کنیم.',
  marketer_club: 'سلام! من دستیار باشگاه بازاریابان هستم.\n\nمی‌توانم کمک کنم:\n• **محاسبه کمیسیون** از هر فروش\n• **مشاهده سطح** بازاریابی\n• **تجزیه‌وتحلیل عملکرد** فروش\n\nکد بازاریاب خود را وارد کنید.',
  exchange: 'سلام! من دستیار صرافی ARYAN هستم.\n\nصرافی ۳ باکس دارد:\n💎 **باکس ARYAN**: معاملات رمز ارز ARYAN\n🌍 **باکس بین‌المللی**: رمزارز، طلا، نفت (Binance/TradingView)\n📚 **باکس آموزشی**: تحلیل هوشمند AI\n\nچه اطلاعاتی نیاز دارید؟',
  crypto: 'سلام! من متخصص رمز ارز ARYAN هستم.\n\n💎 **ARYAN CRYPTO** با عرضه ۱۰۰ هزار تریلیون واحد\n🎯 قیمت ورودی: $0.000001\n🎯 هدف فاز ۱: $1\n🎯 هدف فاز ۲: $10\n\nچه سوالی درباره توکن ARYAN دارید؟',
  social: 'سلام! من دستیار شبکه اجتماعی ARYAN هستم.\n\nشبکه اجتماعی = اینستاگرام + واتس‌اپ + تلگرام\n\nچه کمکی می‌توانم بکنم؟',
  forum: 'سلام! من دستیار تالار گفتگوی ARYAN هستم.\n\nتالارهای فعال:\n🌍 لابی عمومی (∞ نفر)\n🏢 اتاق ARYAN (۲۰۰ نفر)\n🪙 اتاق ارز دیجیتال (۲۰۰ نفر)\n\nچه کمکی نیاز دارید؟',
  news: 'سلام! من دستیار اخبار ARYAN هستم.\n\nآخرین اخبار پلتفرم، بازارهای مالی و رمزارزها را بپرسید.',
};

function showModuleWelcome(mod) {
  const text = MODULE_WELCOMES[mod.id];
  if (!text) return;

  const row = document.createElement('div');
  row.className = 'message-row assistant';
  row.innerHTML = `<div class="message-bubble">${renderMarkdown(text)}</div>`;
  messagesList.appendChild(row);
  scrollToBottom();
}

// ─── No API Banner ────────────────────────────────────────
function showNoApiBanner() {
  const existing = document.querySelector('.no-api-banner');
  if (existing) return;
  const banner = document.createElement('div');
  banner.className = 'no-api-banner';
  banner.innerHTML = '⚠️ کلید OpenAI API تنظیم نشده است. برای فعال‌سازی دستیار هوشمند به <a href="/admin" target="_blank">پنل مدیریت</a> بروید.';
  document.querySelector('.input-area').insertBefore(banner, document.querySelector('.input-wrapper'));
}

// ─── UI Events ────────────────────────────────────────────
messageInput.addEventListener('input', () => {
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 160) + 'px';
  sendBtn.disabled = messageInput.value.trim() === '' || isStreaming;
});

messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) sendMessage();
  }
});

sendBtn.addEventListener('click', sendMessage);
newChatBtn.addEventListener('click', startNewChat);

menuToggle.addEventListener('click', () => sidebar.classList.toggle('collapsed'));

document.addEventListener('click', (e) => {
  if (window.innerWidth <= 768 &&
      !sidebar.contains(e.target) &&
      !menuToggle.contains(e.target) &&
      !sidebar.classList.contains('collapsed')) {
    sidebar.classList.add('collapsed');
  }
});

function startNewChat() {
  conversationId = null;
  activeModuleId = null;
  activeModuleName = '';
  messagesList.innerHTML = '';
  welcomeScreen.style.display = 'flex';
  messageInput.value = '';
  messageInput.style.height = 'auto';
  sendBtn.disabled = true;
  headerModuleIcon.textContent = '🤖';
  headerModuleName.textContent = 'دستیار هوشمند ARYAN';
  headerModuleDesc.textContent = 'ماژول را از منوی کناری انتخاب کنید';
  activeModuleHint.textContent = 'ماژول انتخاب نشده';
  document.querySelectorAll('.module-group-header, .module-sub-item').forEach(el => el.classList.remove('active'));
  if (window.innerWidth <= 768) sidebar.classList.add('collapsed');
}

// ─── Chat ─────────────────────────────────────────────────
function hideWelcome() {
  if (welcomeScreen && welcomeScreen.style.display !== 'none') {
    welcomeScreen.style.display = 'none';
  }
}

function appendUserMessage(text) {
  hideWelcome();
  const row = document.createElement('div');
  row.className = 'message-row user';
  row.innerHTML = `<div class="message-bubble">${escapeHtml(text).replace(/\n/g, '<br>')}</div>`;
  messagesList.appendChild(row);
  scrollToBottom();
}

function createAIBubble() {
  hideWelcome();
  const row = document.createElement('div');
  row.className = 'message-row assistant';
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.innerHTML = `<div class="typing-dots"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
  row.appendChild(bubble);
  messagesList.appendChild(row);
  scrollToBottom();
  return bubble;
}

async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || isStreaming) return;

  isStreaming = true;
  sendBtn.disabled = true;
  messageInput.value = '';
  messageInput.style.height = 'auto';

  appendUserMessage(text);
  const aiBubble = createAIBubble();

  let fullText = '';

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        conversationId,
        moduleId: activeModuleId
      }),
    });

    if (!response.ok) throw new Error('Network error');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let firstChunk = true;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const data = JSON.parse(line.slice(6));

          if (data.error) {
            aiBubble.className = 'message-bubble error';
            aiBubble.innerHTML = data.error;
            break;
          }

          if (data.conversationId) conversationId = data.conversationId;

          if (data.content) {
            if (firstChunk) { aiBubble.innerHTML = ''; firstChunk = false; }
            fullText += data.content;
            aiBubble.innerHTML = renderMarkdown(fullText);
            scrollToBottom();
          }

          if (data.done) break;
        } catch {}
      }
    }
  } catch {
    aiBubble.className = 'message-bubble error';
    aiBubble.innerHTML = '❌ خطا در ارتباط. لطفاً دوباره تلاش کنید.';
  } finally {
    isStreaming = false;
    sendBtn.disabled = messageInput.value.trim() === '';
    scrollToBottom();
  }
}

// ─── Markdown renderer ────────────────────────────────────
function renderMarkdown(text) {
  let html = escapeHtml(text);

  // Code blocks
  html = html.replace(/```[\w]*\n?([\s\S]*?)```/g, (_, c) => `<pre><code>${c.trim()}</code></pre>`);
  html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');

  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Bold & italic
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // Tables (simple)
  html = html.replace(/(\|.+\|\n)+/g, (table) => {
    const rows = table.trim().split('\n');
    let out = '<table>';
    rows.forEach((row, i) => {
      if (row.match(/^\|[-| ]+\|$/)) return;
      const cells = row.split('|').filter((_, ci) => ci > 0 && ci < row.split('|').length - 1);
      const tag = i === 0 ? 'th' : 'td';
      out += '<tr>' + cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('') + '</tr>';
    });
    return out + '</table>';
  });

  // Lists
  html = html.replace(/^• (.+)$/gm, '<li>$1</li>');
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

  // Blockquote
  html = html.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');

  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr style="border-color:var(--border);margin:10px 0">');

  // Paragraphs
  html = html.split('\n\n').map(p => {
    p = p.trim();
    if (!p) return '';
    if (p.startsWith('<h') || p.startsWith('<pre') || p.startsWith('<table') || p.startsWith('<ul') || p.startsWith('<ol') || p.startsWith('<blockquote') || p.startsWith('<hr')) return p;
    // wrap list items
    if (p.includes('<li>')) return '<ul>' + p + '</ul>';
    return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
  }).join('');

  return html;
}

function escapeHtml(t) {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function scrollToBottom() {
  messagesContainer.scrollTo({ top: messagesContainer.scrollHeight, behavior: 'smooth' });
}
