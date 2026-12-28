(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = '#masa-live-agent{position:fixed;z-index:9999;left:16px;bottom:16px;width:min(460px,calc(100vw - 32px));max-height:82vh;overflow:auto;background:#081725;color:#edf5ff;border:1px solid #3b6278;border-radius:16px;box-shadow:0 18px 60px #0009;padding:14px;font:13px/1.7 system-ui,Tahoma,sans-serif;direction:rtl}#masa-live-agent h2{font-size:17px;margin:0 0 8px}#masa-live-agent label{display:block;color:#a9bfd1;font-size:11px;margin:8px 0 3px}#masa-live-agent input,#masa-live-agent textarea{width:100%;box-sizing:border-box;background:#102438;color:#edf5ff;border:1px solid #29465c;border-radius:8px;padding:9px;font:inherit}#masa-live-agent textarea{min-height:70px;resize:vertical}#masa-live-agent button{background:#12434a;border:1px solid #277d78;color:#edf5ff;border-radius:8px;padding:7px 10px;cursor:pointer;margin:4px 3px 4px 0}#masa-live-agent .muted{color:#a9bfd1;font-size:11px}#masa-live-agent .msg{padding:9px;margin:7px 0;border-radius:9px;white-space:pre-wrap;overflow-wrap:anywhere}#masa-live-agent .user{background:#17384b}#masa-live-agent .assistant{background:#102b28;border:1px solid #24554c}#masa-live-agent .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#masa-live-agent .row input{flex:1;min-width:120px}#masa-live-agent #masa-chatlog{max-height:38vh;overflow:auto;border-top:1px solid #29465c;margin-top:10px;padding-top:6px}#masa-live-agent .danger{border-color:#9c6545;background:#3a261c}#masa-agent-toggle{position:fixed;z-index:9998;left:16px;bottom:16px;border:1px solid #277d78;border-radius:999px;background:#12434a;color:white;padding:12px 16px;font-weight:700;box-shadow:0 8px 30px #0008;cursor:pointer}';
  document.head.appendChild(style);
  const toggle = document.createElement('button');
  toggle.id = 'masa-agent-toggle';
  toggle.type = 'button';
  toggle.textContent = '✦ گفت‌وگوی هوشمند';
  document.body.appendChild(toggle);
  const panel = document.createElement('section');
  panel.id = 'masa-live-agent';
  panel.hidden = true;
  panel.innerHTML =
    '<div class="row"><h2>ایجنت هوشمند M.A.S.A.</h2><button id="masa-close" type="button">بستن</button></div>' +
    '<p class="muted">اتصال واقعی به مدل از طریق Worker امن؛ کلید مدل فقط سمت سرور نگهداری می‌شود. توکن دسترسی API در حافظه همین صفحه باقی می‌ماند و ذخیره نمی‌شود.</p>' +
    '<label for="masa-api-url">نشانی API Worker</label><input id="masa-api-url" type="url" placeholder="https://masa-api.your-subdomain.workers.dev">' +
    '<label for="masa-api-token">توکن دسترسی M.A.S.A. API</label><input id="masa-api-token" type="password" autocomplete="off" placeholder="Bearer token — فقط برای این نشست">' +
    '<div class="row"><button id="masa-connect" type="button">بررسی اتصال</button><span id="masa-live-status" class="muted">اتصال تنظیم نشده است.</span></div>' +
    '<div id="masa-chatlog" aria-live="polite"><p class="muted">برای شروع، نشانی Worker و توکن را وارد کنید. سپس پرسش را بفرستید.</p></div>' +
    '<label for="masa-prompt">درخواست / پرسش</label><textarea id="masa-prompt" placeholder="مثلاً: برای ارزیابی ریسک سیلاب شهری، چارچوب داده، مدل و اعتبارسنجی را طراحی کن…"></textarea>' +
    '<div class="row"><button id="masa-send" type="button">ارسال به مدل</button><button id="masa-reset" class="danger" type="button">پاک‌کردن نشست</button></div>' +
    '<p class="muted">در این نسخه مدل پاسخ تولید می‌کند؛ اجرای ابزارهای تغییردهنده، commit، deployment یا انتشار اجتماعی از طریق مدل فعال نیست و باید جداگانه با مجوز انسانی پیاده‌سازی شود.</p>';
  document.body.appendChild(panel);
  const $ = id => document.getElementById(id);
  const messages = [];
  let busy = false;
  const status = text => { $('masa-live-status').textContent = text; };
  const apiUrl = () => {
    const value = $('masa-api-url').value.trim().replace(/\/+$/, '');
    if (!/^https:\/\/[^/]+$/i.test(value)) throw new Error('نشانی Worker باید HTTPS و بدون مسیر اضافی باشد.');
    return value;
  };
  const token = () => {
    const value = $('masa-api-token').value.trim();
    if (!value) throw new Error('توکن دسترسی API وارد نشده است.');
    return value;
  };
  function addMessage(role, content) {
    const item = document.createElement('div');
    item.className = 'msg ' + role;
    item.textContent = (role === 'user' ? 'شما: ' : 'ایجنت: ') + content;
    $('masa-chatlog').appendChild(item);
    $('masa-chatlog').scrollTop = $('masa-chatlog').scrollHeight;
  }
  async function connect() {
    try {
      const response = await fetch(apiUrl() + '/health', { method: 'GET', mode: 'cors', cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || data.status !== 'ok') throw new Error(data.error || 'سرویس یا پایگاه داده آماده نیست.');
      status('Worker سالم است؛ توکن برای اجرای مدل لازم است.');
    } catch (error) { status(error.message || 'خطا در اتصال'); }
  }
  async function send() {
    if (busy) return;
    const prompt = $('masa-prompt').value.trim();
    if (!prompt) { status('درخواست خالی است.'); return; }
    try {
      const base = apiUrl();
      const bearer = token();
      busy = true;
      $('masa-send').disabled = true;
      messages.push({ role: 'user', content: prompt });
      addMessage('user', prompt);
      $('masa-prompt').value = '';
      status('در حال دریافت پاسخ مدل…');
      const response = await fetch(base + '/api/agent/run', {
        method: 'POST', mode: 'cors', cache: 'no-store',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + bearer },
        body: JSON.stringify({ messages: messages.slice(-12) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || ('خطای API: ' + response.status));
      if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('پاسخ مدل معتبر نیست.');
      messages.push({ role: 'assistant', content: data.reply });
      addMessage('assistant', data.reply);
      status('پاسخ دریافت شد · ' + (data.model || 'model'));
    } catch (error) {
      status(error.message || 'خطای نامشخص');
      if (messages.length && messages[messages.length - 1].role === 'user') messages.pop();
    } finally { busy = false; $('masa-send').disabled = false; }
  }
  toggle.addEventListener('click', () => { panel.hidden = !panel.hidden; toggle.hidden = !panel.hidden; });
  $('masa-close').addEventListener('click', () => { panel.hidden = true; toggle.hidden = false; });
  $('masa-connect').addEventListener('click', connect);
  $('masa-send').addEventListener('click', send);
  $('masa-prompt').addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') send(); });
  $('masa-reset').addEventListener('click', () => {
    messages.length = 0;
    $('masa-chatlog').replaceChildren();
    $('masa-chatlog').innerHTML = '<p class="muted">تاریخچه گفت‌وگو در این نشست پاک شد.</p>';
    $('masa-prompt').value = '';
    $('masa-api-token').value = '';
    status('نشست پاک شد؛ توکن دوباره باید وارد شود.');
  });
})();