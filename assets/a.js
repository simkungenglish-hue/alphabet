// 글자 페이지: 소리 하나를 재생기 하나로 튼다(아이폰·카카오톡 브라우저에서도 끊기지 않게, 누를 때 바로 재생).
const P = window.PAGE, au = new Audio();
const go = document.querySelector('#go');
let tick = null;
function mark(kind) { document.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('now', !!kind && b.dataset.a.startsWith(kind + '_'))); }
function reset() { clearInterval(tick); mark(null); go.classList.remove('on'); go.textContent = '▶ 따라 읽기 (2번씩)'; }
window.stopPlay = () => { au.pause(); reset(); };
function playFile(id, onEnd) { au.pause(); au.src = '../audio/' + id + '.mp3'; au.currentTime = 0; au.onended = onEnd; au.play().catch(() => {}); }
document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
  reset(); mark(b.dataset.a.split('_')[0]); playFile(b.dataset.a, () => mark(null));
});
go.textContent = '▶ 따라 읽기 (2번씩)';
go.onclick = () => {
  if (go.classList.contains('on')) { window.stopPlay(); return; }
  reset(); go.classList.add('on'); go.textContent = '■ 멈추기';
  playFile('c_' + P.ch, reset);
  tick = setInterval(() => {
    const t = au.currentTime, seg = P.times.find(s => t >= s[0] && t <= s[1] + 0.05);
    mark(seg ? seg[2] : null);
  }, 80);
};
window.recLabel = () => P.ch.toUpperCase() + P.ch;
