(() => {
  const API = 'https://n8n.srv1528732.hstgr.cloud/webhook/pixelbot';
  const BOOKING_URL = 'https://calendly.com/sulejman-lekovic/30min';
  const MAX_QUESTIONS_PER_SESSION = 20; // saves free-tier quota
  const STORE_KEY = 'pixelflow_chat_v1';
  const WELCOME = "Hey there! 👋 I'm Flo from Pixelflow. Ask me anything about our services, process, or how we can help your team.";
  const EMOJIS = ['😊', '👋', '👍', '🙌', '🚀', '💡', '✨', '🤔', '🙏', '🔥', '💬', '📅'];
  const AVATAR = new URL('pixelbot-avatar.svg', document.currentScript.src).href;

  const root = document.createElement('div');
  document.body.appendChild(root);
  const d = root.attachShadow({ mode: 'open' });
  d.innerHTML = `
<style>
  * { box-sizing: border-box; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
  [hidden] { display: none !important; }
  .bubble { position: fixed; right: 20px; bottom: calc(20px + env(safe-area-inset-bottom, 0px)); width: 60px; height: 60px; border: 0; padding: 0; background: none; cursor: pointer; z-index: 2147483647; border-radius: 18px; box-shadow: 0 8px 24px rgba(20,72,255,.28); transition: transform .18s ease; }
  .bubble:hover { transform: translateY(-2px) scale(1.04); }
  .bubble:focus-visible, button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid #1448ff; outline-offset: 2px; }
  .bubble img { width: 100%; height: 100%; display: block; border-radius: 18px; }
  .dot { position: absolute; top: -2px; right: -2px; width: 14px; height: 14px; border-radius: 50%; background: #f97316; border: 2px solid #f8f9fb; }
  .box { position: fixed; right: 20px; bottom: calc(92px + env(safe-area-inset-bottom, 0px)); width: min(370px, calc(100vw - 40px)); height: min(550px, calc(100vh - 120px)); display: flex; flex-direction: column; background: #f8f9fb; color: #0b1020; border: 1px solid #dfe3ec; border-radius: 18px; box-shadow: 0 18px 50px rgba(11,16,32,.22); z-index: 2147483647; overflow: hidden; }
  header { display: flex; gap: 10px; align-items: center; padding: 12px 14px; background: #0b1122; color: #fff; }
  header img { width: 34px; height: 34px; border-radius: 10px; }
  header .t { flex: 1; line-height: 1.25; }
  header .t small { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: #9db9ff; font-weight: 500; }
  header .t small::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #22c55e; display: inline-block; }
  header .hbtn { background: none; border: 0; color: #cbd5e1; font-size: 18px; line-height: 1; cursor: pointer; padding: 5px 7px; border-radius: 8px; }
  header .hbtn:hover { color: #fff; background: rgba(255,255,255,.1); }
  header .x { font-size: 22px; }
  .log { flex: 1; overflow-y: auto; padding: 14px 12px; display: flex; flex-direction: column; gap: 8px; }
  .msg { max-width: 86%; padding: 9px 12px; border-radius: 14px 14px 14px 4px; background: #fff; border: 1px solid #e6e9f1; font-size: 14px; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
  .me { align-self: flex-end; background: #1448ff; color: #fff; border: 0; border-radius: 14px 14px 4px 14px; }
  .typing { display: inline-flex; align-items: center; gap: 4px; padding: 4px 2px; }
  .typing span { width: 6px; height: 6px; border-radius: 50%; background: #64748b; animation: pf-bounce 1.2s infinite ease-in-out; }
  .typing span:nth-child(2) { animation-delay: .18s; }
  .typing span:nth-child(3) { animation-delay: .36s; }
  @keyframes pf-bounce { 0%, 80%, 100% { transform: translateY(0); opacity: .4; } 40% { transform: translateY(-4px); opacity: 1; } }
  .note { font-size: 11px; color: #566078; padding: 0 12px 8px; line-height: 1.35; }
  .row { display: flex; gap: 6px; padding: 0 12px 10px; align-items: center; }
  input, textarea { flex: 1; min-width: 0; padding: 10px 11px; border: 1px solid #cdd3e2; border-radius: 10px; font-size: 16px; background: #fff; color: #0b1020; }
  button.act { padding: 10px 14px; border: 0; border-radius: 10px; background: #1448ff; color: #fff; cursor: pointer; font-weight: 600; font-size: 14px; }
  button.act:hover { background: #0a2bd1; }
  button.act.alt { background: #0b1122; }
  button.act.alt:hover { background: #1b2540; }
  button.act:disabled { opacity: .6; cursor: default; }
  button.emo { padding: 8px 9px; border: 1px solid #cdd3e2; border-radius: 10px; background: #fff; font-size: 17px; line-height: 1; cursor: pointer; }
  button.emo:hover { border-color: #1448ff; background: #eef3ff; }
  .epick { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px 12px; margin: 0 12px 8px; background: #fff; border: 1px solid #dfe3ec; border-radius: 12px; box-shadow: 0 6px 18px rgba(11,16,32,.08); }
  .epick button { border: 0; background: none; font-size: 19px; padding: 4px 5px; border-radius: 8px; cursor: pointer; line-height: 1; }
  .epick button:hover { background: #eef1f8; transform: scale(1.12); }
  .row .wide { flex: 1; }
  .form { display: flex; flex-direction: column; gap: 8px; padding: 0 12px 12px; }
  .hp { position: absolute; left: -9999px; }
  @media (prefers-reduced-motion: reduce) { .bubble { transition: none; } .typing span { animation: none; opacity: .7; } }
</style>
<div class="box" hidden role="dialog" aria-label="Pixelflow assistant">
  <header>
    <img src="${AVATAR}" alt="">
    <div class="t"><strong>Flo</strong><small>Online · Pixelflow assistant</small></div>
    <button class="hbtn" data-a="reset" title="New conversation" aria-label="Reset conversation">&#8634;</button>
    <button class="hbtn x" data-a="close" aria-label="Close chat">&times;</button>
  </header>
  <div class="log" aria-live="polite"></div>
  <div class="row"><button class="act alt wide" data-a="form">Send a message</button><button class="act wide" data-a="book">Book a call</button></div>
  <div class="form" hidden>
    <input data-f="name" placeholder="Your name" maxlength="80" aria-label="Your name">
    <input data-f="email" type="email" placeholder="Your email" maxlength="120" aria-label="Your email">
    <textarea data-f="message" rows="3" maxlength="1500" placeholder="How can we help?" aria-label="Your message"></textarea>
    <input data-f="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="act" data-a="send-lead">Send</button>
  </div>
  <div class="epick" hidden>${EMOJIS.map((e) => `<button type="button" data-e="${e}" aria-label="Insert ${e}">${e}</button>`).join('')}</div>
  <div class="row">
    <button class="emo" type="button" data-a="emoji" aria-label="Choose emoji">😊</button>
    <input data-f="q" maxlength="500" placeholder="Ask about our services" aria-label="Ask about our services">
    <button class="act" data-a="ask">Ask</button>
  </div>
  <div class="note">AI assistant. Messages are processed by Google's AI and may be used to improve it. Please do not share sensitive information.</div>
</div>
<button class="bubble" aria-label="Open chat"><img src="${AVATAR}" alt=""><span class="dot"></span></button>`;

  const $ = (s) => d.querySelector(s);
  const f = (n) => d.querySelector(`[data-f="${n}"]`);

  let messages = [];
  let history = [];
  let asked = 0;

  const save = () => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ messages: messages.slice(-40), history: history.slice(-12), asked }));
    } catch { /* ignore storage errors */ }
  };

  const renderMsg = (text, me) => {
    const el = document.createElement('div');
    el.className = me ? 'msg me' : 'msg';
    el.textContent = text;
    $('.log').appendChild(el);
    $('.log').scrollTop = $('.log').scrollHeight;
    return el;
  };

  const add = (text, me, persist = true) => {
    const el = renderMsg(text, me);
    if (persist) {
      messages.push({ text, me: !!me });
      save();
    }
    return el;
  };

  const addTyping = () => {
    const el = document.createElement('div');
    el.className = 'msg';
    el.innerHTML = '<span class="typing" aria-label="Flo is typing"><span></span><span></span><span></span></span>';
    $('.log').appendChild(el);
    $('.log').scrollTop = $('.log').scrollHeight;
    return el;
  };

  const load = () => {
    try {
      const raw = sessionStorage.getItem(STORE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.messages) && s.messages.length) {
          messages = s.messages;
          history = Array.isArray(s.history) ? s.history : [];
          asked = Number(s.asked) || 0;
          messages.forEach((m) => renderMsg(m.text, m.me));
          return;
        }
      }
    } catch { /* ignore corrupt storage */ }
    add(WELCOME, false);
  };

  const resetChat = () => {
    if (busy) return;
    $('.log').innerHTML = '';
    messages = [];
    history = [];
    add(WELCOME, false);
    $('.epick').hidden = true;
  };

  const post = async (body) => {
    const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error();
    return res.json();
  };

  load();
  if (!BOOKING_URL) $('[data-a="book"]').hidden = true;

  let busy = false;
  const ask = async () => {
    const q = f('q').value.trim();
    if (!q || busy) return;
    if (asked >= MAX_QUESTIONS_PER_SESSION) {
      add('You have reached the chat limit for this session. Please use "Send a message" or "Book a call" and we will help you directly.', false);
      return;
    }
    busy = true;
    asked++;
    f('q').value = '';
    $('.epick').hidden = true;
    add(q, true);
    const wait = addTyping();
    try {
      const r = await post({ type: 'chat', message: q, history });
      wait.textContent = r.reply;
      messages.push({ text: r.reply, me: false });
      if (r.ok) history.push({ role: 'user', text: q }, { role: 'model', text: r.reply });
      save();
    } catch {
      const err = 'Something went wrong. Please try again.';
      wait.textContent = err;
      messages.push({ text: err, me: false });
      save();
    }
    busy = false;
  };

  let sending = false;
  const lead = async () => {
    if (sending) return;
    sending = true;
    const btn = $('[data-a="send-lead"]');
    btn.disabled = true;
    const body = { type: 'lead' };
    for (const k of ['name', 'email', 'message', 'website']) body[k] = f(k).value;
    try {
      const r = await post(body);
      add(r.reply, false);
      if (r.ok) { f('message').value = ''; $('.form').hidden = true; }
    } catch { add('Something went wrong. Please try again.', false); }
    btn.disabled = false;
    sending = false;
  };

  const toggle = (open) => {
    const box = $('.box');
    box.hidden = open === undefined ? !box.hidden : !open;
    $('.dot').hidden = true;
    if (!box.hidden) f('q').focus();
    else $('.epick').hidden = true;
  };

  $('.bubble').onclick = () => toggle();
  f('q').onkeydown = (e) => { if (e.key === 'Enter') ask(); };
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  d.addEventListener('click', (e) => {
    const btn = e.target.closest ? e.target.closest('button') : e.target;
    if (!btn) return;
    if (btn.dataset.e) {
      const inp = f('q');
      inp.value = (inp.value + btn.dataset.e).slice(0, 500);
      $('.epick').hidden = true;
      inp.focus();
      return;
    }
    const a = btn.dataset.a;
    if (a === 'ask') ask();
    if (a === 'close') toggle(false);
    if (a === 'reset') resetChat();
    if (a === 'emoji') $('.epick').hidden = !$('.epick').hidden;
    if (a === 'form') $('.form').hidden = !$('.form').hidden;
    if (a === 'book') window.open(BOOKING_URL, '_blank', 'noopener');
    if (a === 'send-lead') lead();
  });
})();
