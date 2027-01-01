(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `<div class="card">
    <div class="seg" id="pre">${[1,5,10,25,60].map(n=>`<button data-v="${n}" class="${n===25?'on':''}">${n} ${esc(L.min||'min')}</button>`).join('')}</div>
    <div class="row">
      <div class="field"><label>${esc(L.minutes||'')}</label><input type="number" id="mi" min="0" max="999" value="25" inputmode="numeric"></div>
      <div class="field"><label>${esc(L.seconds||'')}</label><input type="number" id="se" min="0" max="59" value="0" inputmode="numeric"></div>
    </div>
    <div class="timer" id="disp">25:00</div>
    <div class="prog"><i id="bar" style="width:100%"></i></div>
    <div style="text-align:center" class="note" id="st">${esc(L.ready||'')}</div>
    <div class="row" style="margin-top:8px"><button class="btn grad" id="start">▶ ${esc(L.start||'')}</button><button class="btn ghost" id="reset">↺ ${esc(T('reset'))}</button></div>
  </div>`;
  let total = 25*60, remain = total, running = false, endAt = 0, tick = null, auto = false;
  function fmt(s){ s = Math.max(0, s); const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), r = s%60; const p = x => String(x).padStart(2,'0'); return h > 0 ? h + ':' + p(m) + ':' + p(r) : p(m) + ':' + p(r); }
  function render(){
    $('#disp').textContent = fmt(remain);
    $('#disp').classList.toggle('warn', remain <= 10 && total > 0 && remain > 0);
    const pct = total > 0 ? remain / total * 100 : 0; $('#bar').style.width = Math.max(0, Math.min(100, pct)) + '%';
  }
  function beep(){
    try{ const AC = window.AudioContext || window.webkitAudioContext; const ac = new AC(); const o = ac.createOscillator(), g = ac.createGain(); o.connect(g); g.connect(ac.destination); o.type='sine'; o.frequency.value=880; g.gain.setValueAtTime(.001, ac.currentTime); g.gain.exponentialRampToValueAtTime(.3, ac.currentTime+.02); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime+1.2); o.start(); o.stop(ac.currentTime+1.25); }catch(e){}
    if(navigator.vibrate) try{ navigator.vibrate([300,120,300]); }catch(e){}
  }
  function finish(){
    running = false; clearInterval(tick); remain = 0; render(); $('#st').textContent = L.done || ''; $('#start').innerHTML = '▶ ' + esc(L.start||''); beep(); toast(L.done||'');
  }
  function loop(){
    if(!running) return;
    const left = Math.ceil((endAt - Date.now())/1000);
    remain = Math.max(0, left); render();
    if(remain <= 0) finish();
  }
  function start(){
    if(remain <= 0){ remain = total; }
    if(total <= 0){ toast(T('err')); return; }
    running = true; endAt = Date.now() + remain * 1000; clearInterval(tick); tick = setInterval(loop, 200);
    $('#start').innerHTML = '⏸ ' + esc(L.pause||''); $('#st').textContent = L.running || '';
  }
  function pause(){ running = false; clearInterval(tick); $('#start').innerHTML = '▶ ' + esc(L.resume||''); $('#st').textContent = L.paused || ''; }
  function reset(){ running = false; clearInterval(tick); remain = total; render(); $('#start').innerHTML = '▶ ' + esc(L.start||''); $('#st').textContent = L.ready || ''; }
  function setTotal(sec){ total = Math.max(0, Math.round(sec)); reset(); }
  $$('#pre button').forEach(b => b.onclick = function(){ $$('#pre button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); const n = +b.dataset.v; $('#mi').value = n; $('#se').value = 0; setTotal(n*60); });
  function custom(){ $$('#pre button').forEach(x=>x.classList.remove('on')); setTotal((parseInt($('#mi').value)||0)*60 + (parseInt($('#se').value)||0)); }
  $('#mi').oninput = custom; $('#se').oninput = custom;
  $('#start').onclick = function(){ if(running) pause(); else start(); };
  $('#reset').onclick = reset;
  render();
  if(isDemo()){ setTimeout(function(){ if(!running) start(); }, 450); }
})();
