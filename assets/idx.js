// 전체 페이지(차트 QR): 글자를 누르면 묶음 음원(이름 2·소리 2·단어 2), 전체 듣기는 all.mp3 하나.
// 재생기 하나를 누를 때 바로 틀어서 아이폰·카카오톡 브라우저에서도 소리가 막히지 않게 한다.
const D = window.IDX, au = new Audio();
const cells = [...document.querySelectorAll('.cell')], nowtxt = document.querySelector('#nowtxt');
const stopB = document.querySelector('#stop'), allB = document.querySelector('#all');
const LBL = { n: '이름', s: '소리', w: '단어' };
let tick = null, sel = null, mode = null;
const order = Object.keys(D.info);
function hi(ch) { cells.forEach(c => c.classList.toggle('now', c.dataset.ch === ch)); }
let lastKind = null;
function say(ch, kind, follow) {
  if (follow) { if (!kind && lastKind) { kind = lastKind; follow = '따라 말해요!'; } else { lastKind = kind; follow = ''; } }
  const i = D.info[ch];
  const what = kind === 'n' ? ch.toUpperCase() : kind === 's' ? i.ipa + ' ' + i.k : i.w;
  nowtxt.innerHTML = `<b class="en">${ch.toUpperCase()}${ch}</b> ${kind ? LBL[kind] + ' · <span class="en">' + what + '</span>' : ''}${follow ? ' <em>' + follow + '</em>' : ''}`;
}
function done() { clearInterval(tick); mode = null; hi(null); stopB.hidden = true; allB.classList.remove('on'); allB.textContent = '▶ A부터 Z까지 전체 듣기';
  if (sel) { say(sel); hi(sel); setTimeout(() => hi(null), 600); } }
window.stopPlay = () => { au.pause(); done(); };
function start(src) { au.pause(); au.src = src; au.currentTime = 0; au.onended = done; au.play().catch(() => {}); stopB.hidden = false; }
function segOf(ch, t) { const s = D.times.each[ch].find(s => t >= s[0] && t <= s[1] + 0.05); return s ? s[2] : null; }
cells.forEach(c => c.onclick = () => {
  clearInterval(tick); const ch = c.dataset.ch; sel = ch; mode = 'one';
  allB.classList.remove('on'); allB.textContent = '▶ A부터 Z까지 전체 듣기';
  lastKind = null; hi(ch); say(ch); start('audio/c_' + ch + '.mp3');
  document.querySelector('#rectip').innerHTML = `오늘 글자 <b class="en">${ch.toUpperCase()}${ch}</b> — 3번 따라 읽은 뒤 녹음해서 선생님께 보내요.`;
  tick = setInterval(() => { say(ch, segOf(ch, au.currentTime), true); }, 80);
});
allB.onclick = () => {
  if (mode === 'all') { window.stopPlay(); return; }
  clearInterval(tick); mode = 'all'; sel = null; allB.classList.add('on'); allB.textContent = '■ 전체 듣기 멈추기';
  start('audio/all.mp3');
  tick = setInterval(() => {
    const t = au.currentTime; let cur = order[0];
    for (const ch of order) if (t >= D.times.all[ch]) cur = ch;
    hi(cur); say(cur, segOf(cur, t - D.times.all[cur]), true);
    const el = cells.find(c => c.dataset.ch === cur);
    if (el && el.dataset.seen !== '1') { lastKind = null; cells.forEach(c => c.dataset.seen = ''); el.dataset.seen = '1'; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }, 120);
};
stopB.onclick = () => window.stopPlay();
window.recLabel = () => sel ? sel.toUpperCase() + sel : '';
