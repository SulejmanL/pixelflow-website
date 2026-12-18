(() => {
  const API = 'https://n8n.srv1528732.hstgr.cloud/webhook/pixelbot';
  const BOOKING_URL = 'https://calendly.com/sulejman-lekovic/30min';
  const MAX_QUESTIONS_PER_SESSION = 20; // saves free-tier quota
  const STORE_KEY = 'pixelflow_chat_v1';
  const WELCOME = "Hey there! 👋 I'm Flo from Pixelflow.\n\nAsk me anything about our services, process, or how we can help your team.";
  const EMOJIS = ['😊', '👋', '👍', '🙌', '🚀', '💡', '✨', '🤔', '🙏', '🔥', '💬', '📅'];
  const AVATAR = new URL('pixelbot-avatar.jpg?v=5', document.currentScript.src).href;

  const root = document.createElement('div');
  document.body.appendChild(root);
  const d = root.attachShadow({ mode: 'open' });
  d.innerHTML = `
<style>
  * { box-sizing: border-box; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; -webkit-tap-highlight-color: transparent; }
  [hidden] { display: none !important; }
  .bubble { position: fixed; right: 20px; bottom: calc(20px + env(safe-area-inset-bottom, 0px)); width: 60px; height: 60px; border: 1.5px solid rgba(56,189,248,.55); padding: 0; background: linear-gradient(135deg, #133f8e 0%, #0d2d6b 52%, #091f4e 100%); cursor: pointer; z-index: 2147483647; border-radius: 18px; box-shadow: 0 10px 26px -4px rgba(0,119,230,.52), inset 0 1px 0 rgba(186,248,255,.28); opacity: 0; transform: translateY(10px) scale(.92); pointer-events: none; transition: opacity .28s ease, transform .28s ease, box-shadow .18s ease, border-color .18s ease; }
  .bubble.ready { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
  .bubble.ready:hover { transform: translateY(-2px) scale(1.04); border-color: rgba(125,211,252,.85); box-shadow: 0 14px 32px -4px rgba(0,149,255,.62); }
  .bubble:focus-visible, button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid #0070e0; outline-offset: 2px; }
  .bubble img { width: 100%; height: 100%; display: block; border-radius: 16.5px; object-fit: cover; }
  .dot { position: absolute; top: -3px; right: -3px; width: 14px; height: 14px; border-radius: 50%; background: #00b8ff; box-shadow: 0 0 8px rgba(0,184,255,.8); border: 2px solid #f6f8fc; }
  .box { position: fixed; right: 20px; bottom: calc(92px + env(safe-area-inset-bottom, 0px)); width: min(380px, calc(100vw - 32px)); height: min(560px, calc(100dvh - 116px)); display: flex; flex-direction: column; background: #f6f8fc; color: #071024; border: 1px solid #d5dfef; border-radius: 22px; box-shadow: 0 24px 56px -16px rgba(13,45,107,.28); z-index: 2147483647; overflow: hidden; }
  header { display: flex; gap: 11px; align-items: center; padding: 13px 15px; background: linear-gradient(135deg, #133f8e 0%, #0d2d6b 52%, #091f4e 100%); border-bottom: 1px solid rgba(56,189,248,.28); color: #fff; flex-shrink: 0; }
  header img { width: 38px; height: 38px; border-radius: 11px; border: 1px solid rgba(125,211,252,.45); box-shadow: 0 4px 12px -2px rgba(0,149,255,.45); object-fit: cover; flex-shrink: 0; }
  header .t { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; line-height: 1.2; }
  header .t strong { font-family: 'Space Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif; font-size: 15.5px; font-weight: 700; letter-spacing: -0.02em; color: #fff; }
  header .t small { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: #bae6fd; font-weight: 500; }
  header .t small::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #34d399; box-shadow: 0 0 8px #34d399; display: inline-block; flex-shrink: 0; }
  header .hbtn { background: rgba(255,255,255,.06); border: 1px solid rgba(125,211,252,.2); color: #e0f2fe; font-size: 17px; line-height: 1; cursor: pointer; width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border-radius: 10px; transition: background .18s ease, border-color .18s ease, color .18s ease; }
  header .hbtn:hover { color: #fff; border-color: rgba(125,211,252,.55); background: rgba(56,189,248,.2); }
  header .x { font-size: 21px; }
  .log { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 14px 12px; display: flex; flex-direction: column; gap: 10px; scrollbar-width: thin; scrollbar-color: #c5d3e8 transparent; }
  .log::-webkit-scrollbar { width: 5px; }
  .log::-webkit-scrollbar-thumb { background: #c5d3e8; border-radius: 99px; }
  .msg { max-width: 88%; padding: 10px 13px; border-radius: 16px 16px 16px 4px; background: #fff; border: 1px solid #d5dfef; color: #071024; box-shadow: 0 2px 8px -4px rgba(7,16,36,.07); font-size: 14px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
  .me { align-self: flex-end; background: linear-gradient(112deg, #0066e6 0%, #0095ff 100%); color: #fff; border: 0; border-radius: 16px 16px 4px 16px; box-shadow: 0 8px 20px -8px rgba(0,149,255,.55); }
  .typing { display: inline-flex; align-items: center; gap: 4px; padding: 4px 2px; }
  .typing span { width: 6px; height: 6px; border-radius: 50%; background: #0070e0; animation: pf-bounce 1.2s infinite ease-in-out; }
  .typing span:nth-child(2) { animation-delay: .18s; }
  .typing span:nth-child(3) { animation-delay: .36s; }
  @keyframes pf-bounce { 0%, 80%, 100% { transform: translateY(0); opacity: .35; } 40% { transform: translateY(-4px); opacity: 1; } }
  .foot { flex-shrink: 0; background: #ffffff; border-top: 1px solid #d5dfef; padding-top: 10px; padding-bottom: 4px; }
  .note { font-size: 11px; color: #45526d; padding: 0 12px 8px; line-height: 1.35; }
  .row { display: flex; gap: 7px; padding: 0 12px 9px; align-items: center; }
  input, textarea { flex: 1; min-width: 0; padding: 10px 12px; border: 1px solid #c5d3e8; border-radius: 12px; font-size: 16px; background: #f6f8fc; color: #071024; transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease; }
  input::placeholder, textarea::placeholder { color: #64748b; }
  input:focus, textarea:focus { outline: none; border-color: #0070e0; background: #ffffff; box-shadow: 0 0 0 3px rgba(0,112,224,.12); }
  button.act { padding: 10px 15px; border: 0; border-radius: 12px; background: linear-gradient(112deg, #0066e6 0%, #0095ff 100%); color: #fff; box-shadow: 0 8px 20px -8px rgba(0,149,255,.55); cursor: pointer; font-weight: 600; font-size: 13.5px; min-height: 40px; transition: filter .18s ease, transform .18s ease, background .18s ease, border-color .18s ease, color .18s ease; }
  button.act:hover { background: linear-gradient(112deg, #0052cc 0%, #0080ee 100%); transform: translateY(-1px); }
  button.act.wide { border-radius: 999px; }
  button.act.alt { background: #eef4fc; color: #0b2d6b; border: 1px solid rgba(0,112,224,.28); box-shadow: none; }
  button.act.alt:hover, button.act.alt.open { background: rgba(0,112,224,.14); border-color: #0070e0; color: #0066e6; }
  button.act:disabled { opacity: .6; cursor: default; transform: none; }
  button.emo { width: 40px; height: 40px; padding: 0; border: 1px solid #c5d3e8; border-radius: 12px; background: #f6f8fc; font-size: 18px; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; transition: border-color .18s ease, background .18s ease; }
  button.emo:hover { border-color: #0070e0; background: #eef4fc; }
  .epick { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px 10px; margin: 0 12px 8px; background: #fff; border: 1px solid #d5dfef; border-radius: 14px; box-shadow: 0 8px 22px -6px rgba(13,45,107,.14); }
  .epick button { border: 0; background: none; font-size: 20px; width: 34px; height: 34px; border-radius: 8px; cursor: pointer; line-height: 1; display: inline-flex; align-items: center; justify-content: center; }
  .epick button:hover { background: #eef4fc; transform: scale(1.1); }
  .row .wide { flex: 1; }
  .form { display: flex; flex-direction: column; gap: 8px; padding: 0 12px 10px; }
  .hp { position: absolute; left: -9999px; }
  @media (max-width: 640px) {
    .bubble { right: 16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); width: 54px; height: 54px; border-radius: 16px; }
    .bubble img { border-radius: 16px; }
    .box { inset: 0; right: 0; bottom: 0; width: 100%; height: 100dvh; max-height: 100dvh; border-radius: 0; border: 0; box-shadow: none; }
    header { padding: calc(12px + env(safe-area-inset-top, 0px)) 14px 12px; }
    header .hbtn { width: 40px; height: 40px; }
    .foot { padding-bottom: calc(6px + env(safe-area-inset-bottom, 0px)); }
    .msg { max-width: 90%; font-size: 15px; }
  }
  @media (prefers-reduced-motion: reduce) { .bubble { transition: none; } .typing span { animation: none; opacity: .7; } }
</style>
<div class="box" hidden role="dialog" aria-modal="true" aria-label="Pixelflow assistant">
  <header>
    <img src="${AVATAR}" alt="" loading="lazy" decoding="async">
    <div class="t"><strong>Flo</strong><small>Online · Pixelflow assistant</small></div>
    <button class="hbtn" data-a="reset" title="New conversation" aria-label="Reset conversation">&#8634;</button>
    <button class="hbtn x" data-a="close" aria-label="Close chat">&times;</button>
  </header>
  <div class="log" aria-live="polite"></div>
  <div class="foot">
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
</div>
<button class="bubble" type="button" data-a="toggle" aria-expanded="false" aria-label="Open chat"><img src="${AVATAR}" alt="" loading="lazy" decoding="async"><span class="dot"></span></button>`;

  const $ = (s) => d.querySelector(s);
  const f = (n) => d.querySelector(`[data-f="${n}"]`);
  const isMobile = () => window.matchMedia('(max-width: 640px)').matches;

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

  // Keep mobile full-screen box aligned above the virtual keyboard on iOS/Android
  const syncViewport = () => {
    const box = $('.box');
    if (box.hidden || !isMobile()) {
      box.style.height = '';
      box.style.top = '';
      return;
    }
    const vv = window.visualViewport;
    if (vv) {
      box.style.height = `${vv.height}px`;
      box.style.top = `${vv.offsetTop}px`;
      $('.log').scrollTop = $('.log').scrollHeight;
    }
  };
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewport);
    window.visualViewport.addEventListener('scroll', syncViewport);
  }

  load();
  if (!BOOKING_URL) $('[data-a="book"]').hidden = true;

  let busy = false;
  const ask = async () => {
    const q = f('q').value.trim();
    if (!q || busy) return;
    if (asked >= MAX_QUESTIONS_PER_SESSION) {
      add('You have reached the chat limit for this session.\n\nPlease use "Send a message" or "Book a call" and we will help you directly.', false);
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
      if (r.ok) { f('message').value = ''; $('.form').hidden = true; $('[data-a="form"]').classList.remove('open'); }
    } catch { add('Something went wrong. Please try again.', false); }
    btn.disabled = false;
    sending = false;
  };

  const toggle = (open) => {
    const box = $('.box');
    const bubble = $('.bubble');
    const willOpen = open === undefined ? box.hidden : open;
    box.hidden = !willOpen;
    $('.dot').hidden = true;
    bubble.hidden = willOpen && isMobile();
    bubble.setAttribute('aria-expanded', String(willOpen));
    bubble.setAttribute('aria-label', willOpen ? 'Minimize chat' : 'Open chat');
    document.body.style.overflow = willOpen && isMobile() ? 'hidden' : '';
    if (willOpen) {
      syncViewport();
      if (!isMobile()) f('q').focus();
    } else {
      $('.epick').hidden = true;
      box.style.height = '';
      box.style.top = '';
    }
  };

  const revealBubble = () => {
    const appRoot = document.getElementById('root');
    if (appRoot && appRoot.childElementCount > 0) {
      requestAnimationFrame(() => $('.bubble').classList.add('ready'));
      return true;
    }
    return false;
  };
  if (!revealBubble()) {
    const onLoad = () => {
      if (!revealBubble()) setTimeout(() => $('.bubble').classList.add('ready'), 250);
    };
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
  }
  const hideOnUnload = () => { root.style.display = 'none'; };
  window.addEventListener('beforeunload', hideOnUnload);
  window.addEventListener('pagehide', hideOnUnload);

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
    if (a === 'toggle') toggle();
    if (a === 'ask') ask();
    if (a === 'close') toggle(false);
    if (a === 'reset') resetChat();
    if (a === 'emoji') $('.epick').hidden = !$('.epick').hidden;
    if (a === 'form') {
      const nextHidden = !$('.form').hidden;
      $('.form').hidden = nextHidden;
      $('[data-a="form"]').classList.toggle('open', !nextHidden);
      $('.epick').hidden = true;
      syncViewport();
    }
    if (a === 'book') window.open(BOOKING_URL, '_blank', 'noopener,noreferrer');
    if (a === 'send-lead') lead();
  });
})();
