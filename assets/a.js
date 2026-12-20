const P = window.PAGE, A = {};
let playing = false, stop = false;
const $ = s => document.querySelector(s);
function audio(id) { if (!A[id]) { A[id] = new Audio('../audio/' + id + '.mp3'); A[id].preload = 'auto'; } return A[id]; }
function play(id) {
  return new Promise(r => {
    const a = audio(id); a.currentTime = 0;
    a.onended = () => r(a.duration || 0.8); a.onerror = () => r(0.8);
    a.play().catch(() => r(0.8));
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
function mark(id) { document.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('now', b.dataset.a === id)); }
document.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
  if (playing) return; mark(b.dataset.a); await play(b.dataset.a); mark(null);
});
const go = $('#go');
go.onclick = async () => {
  if (playing) { stop = true; return; }
  playing = true; stop = false; go.classList.add('on'); go.textContent = '■ 멈추기';
  for (let round = 0; round < 3 && !stop; round++) {
    for (const id of P.seq) {
      if (stop) break;
      mark(id); const d = await play(id); mark(null);
      await wait(Math.max(1100, d * 1000 + 700));   // 따라 말할 틈
    }
    if (!stop && round < 2) await wait(700);
  }
  mark(null); playing = false; go.classList.remove('on'); go.textContent = '▶ 따라 읽기';
};

// 녹음: 휴대폰 마이크로 녹음 → 다시 듣기 → 공유(카카오톡 등)로 보내기
let rec = null, chunks = [], blob = null, url = null;
const rb = $('#rec'), pb = $('#play'), sb = $('#send'), msg = $('#msg');
rb.onclick = async () => {
  if (rec && rec.state === 'recording') { rec.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks = []; rec = new MediaRecorder(stream);
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
      rb.classList.remove('on'); rb.textContent = '● 다시 녹음'; pb.disabled = false; sb.disabled = false;
      msg.textContent = '녹음했어요! 내 목소리를 들어 보고, 잘했으면 보내기를 눌러요.';
    };
    rec.start(); rb.classList.add('on'); rb.textContent = '■ 녹음 끝';
    msg.textContent = '녹음 중이에요. 크게 말하고 다 하면 ■ 녹음 끝을 눌러요.';
  } catch (e) {
    msg.textContent = '마이크를 쓸 수 없어요. 휴대폰 녹음 앱으로 녹음해서 보내 주세요.';
  }
};
pb.onclick = () => { if (url) new Audio(url).play(); };
sb.onclick = async () => {
  if (!blob) return;
  const ext = (blob.type.includes('mp4') || blob.type.includes('aac')) ? 'm4a' : (blob.type.includes('ogg') ? 'ogg' : 'webm');
  const d = new Date(), stamp = `${d.getMonth() + 1}월${d.getDate()}일`;
  const file = new File([blob], `알파벳_${P.ch.toUpperCase()}${P.ch}_${stamp}.${ext}`, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `알파벳 ${P.ch.toUpperCase()}${P.ch} 녹음` }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = url; a.download = file.name; a.click();
  msg.textContent = '파일로 저장했어요. 카카오톡에서 파일 보내기로 선생님께 보내 주세요.';
};
