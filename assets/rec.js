// 녹음: 휴대폰 마이크로 녹음 → 다시 듣기 → 공유(카카오톡 등)로 보내기. window.recLabel()이 파일 이름에 들어갈 글자를 준다.
(() => {
  const $ = s => document.querySelector(s);
  let rec = null, chunks = [], blob = null, url = null;
  const rb = $('#rec'), pb = $('#play'), sb = $('#send'), msg = $('#msg');
  if (!rb) return;
  rb.onclick = async () => {
    if (window.stopPlay) window.stopPlay();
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
    const file = new File([blob], `알파벳_${window.recLabel ? window.recLabel() : ''}_${stamp}.${ext}`, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: '알파벳 녹음' }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = url; a.download = file.name; a.click();
    msg.textContent = '파일로 저장했어요. 카카오톡에서 파일 보내기로 선생님께 보내 주세요.';
  };
})();
