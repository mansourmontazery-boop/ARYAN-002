let conversationId = null;
let isStreaming = false;

const messagesContainer = document.getElementById('messagesContainer');
const messagesList = document.getElementById('messagesList');
const welcomeScreen = document.getElementById('welcomeScreen');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const newChatBtn = document.getElementById('newChatBtn');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.querySelector('.sidebar');

// ── Auto-resize textarea ──
messageInput.addEventListener('input', () => {
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 160) + 'px';
  sendBtn.disabled = messageInput.value.trim() === '' || isStreaming;
});

// ── Send on Enter (Shift+Enter for new line) ──
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) sendMessage();
  }
});

sendBtn.addEventListener('click', sendMessage);
newChatBtn.addEventListener('click', startNewChat);

menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
});

document.addEventListener('click', (e) => {
  if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
    sidebar.classList.remove('open');
  }
});

function startNewChat() {
  conversationId = null;
  messagesList.innerHTML = '';
  welcomeScreen.style.display = 'flex';
  messageInput.value = '';
  messageInput.style.height = 'auto';
  sendBtn.disabled = true;
  sidebar.classList.remove('open');
}

function askAbout(question) {
  if (isStreaming) return;
  messageInput.value = question;
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 160) + 'px';
  sendBtn.disabled = false;
  sendMessage();
  sidebar.classList.remove('open');
}

function hideWelcome() {
  if (welcomeScreen.style.display !== 'none') {
    welcomeScreen.style.display = 'none';
  }
}

function appendUserMessage(text) {
  hideWelcome();
  const row = document.createElement('div');
  row.className = 'message-row user';
  row.innerHTML = `
    <div class="avatar user">👤</div>
    <div class="bubble user">${escapeHtml(text).replace(/\n/g, '<br>')}</div>
  `;
  messagesList.appendChild(row);
  scrollToBottom();
}

function createAIMessageRow() {
  hideWelcome();
  const row = document.createElement('div');
  row.className = 'message-row ai';
  row.innerHTML = `
    <div class="avatar ai">A</div>
    <div class="bubble ai">
      <div class="typing-dots"><span></span><span></span><span></span></div>
    </div>
  `;
  messagesList.appendChild(row);
  scrollToBottom();
  return row.querySelector('.bubble.ai');
}

function renderMarkdown(text) {
  return text
    .replace(/```([\s\S]*?)```/g, (_, code) => `<pre>${escapeHtml(code).trim()}</pre>`)
    .replace(/`([^`]+)`/g, (_, c) => `<code>${escapeHtml(c)}</code>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h3>$1</h3>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/\n/g, '<br>');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function scrollToBottom() {
  messagesContainer.scrollTo({ top: messagesContainer.scrollHeight, behavior: 'smooth' });
}

async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || isStreaming) return;

  isStreaming = true;
  sendBtn.disabled = true;
  messageInput.value = '';
  messageInput.style.height = 'auto';

  appendUserMessage(text);
  const aiBubble = createAIMessageRow();

  let fullText = '';

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, conversationId }),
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
            aiBubble.innerHTML = `<span style="color:#f87171">${data.error}</span>`;
            break;
          }

          if (data.conversationId) {
            conversationId = data.conversationId;
          }

          if (data.content) {
            if (firstChunk) {
              aiBubble.innerHTML = '';
              firstChunk = false;
            }
            fullText += data.content;
            aiBubble.innerHTML = renderMarkdown(fullText);
            scrollToBottom();
          }

          if (data.done) break;
        } catch {}
      }
    }
  } catch (err) {
    aiBubble.innerHTML = '<span style="color:#f87171">خطا در ارتباط. لطفاً دوباره تلاش کنید.</span>';
  } finally {
    isStreaming = false;
    sendBtn.disabled = messageInput.value.trim() === '';
    scrollToBottom();
  }
}
