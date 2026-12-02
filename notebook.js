/* ═══════════════════════════════════════════════════════════
   비토리오의 수첩 — 연대기 "Taken in by Silvio Salvatore…"를 누를 때마다 다른 쪽지
   필체: 반흘림 정자체, 강한 필압, 짙은 보랏빛 잉크(#2D2346), Cormorant Garamond Italic
   heavy: 감정이 격할 때(필압↑, 번짐↑)   cat: 마리아에게 쓴 사적인 메모(고양이 낙서)
   ═══════════════════════════════════════════════════════════ */
const NOTES = [
  {d:'Sept. 22', t:"Good morning. It's past eight."},
  {d:'Sept. 22', t:"Signor Giancarlo is waiting in the dining hall. He's already had two cups of coffee."},
  {d:'Sept. 22', t:"If you don't get up, I'll have to carry you down. I'd rather not explain that to him."},
  {d:'Sept. 22', t:"I know. I wasn't serious either."},
  {d:'Sept. 24', t:"The tie was strategic. Rats let their guard down around a man who can't dress himself properly."},
  {d:'Sept. 24', t:"If you need anything, ring the bell. I'll be across the hall."},
  {d:'Oct. 3',   t:"We can stay a little longer if you wish. The garden is quiet today."},
  {d:'Oct. 3',   t:"Yes or No.", cat:true},
  {d:'Oct. 12',  t:"I happen to like jazz very much. Especially when it's played with such honesty."},
  {d:'Oct. 13',  t:"Then I will live as your man. From this moment on, my life is yours. Entirely.", heavy:true},
  {d:'Oct. 14',  t:"If it were me, I wouldn't have let you sell your hair. I would have sold my everything first."},
  {d:'Oct. 15',  t:"Happy Birthday, Masha.", cat:true},
  {d:'Oct. 15',  t:"I stayed up making this, and every second felt like it was already yours."},
  {d:'Nov. 15',  t:"I brought canelé today. The bakery on 72nd Street bakes them on Fridays only."},
  {d:'Nov. 15',  t:"Then I will buy every canelé on 72nd Street every Friday until they run out of sugar.", cat:true},
  {d:'Nov. 22',  t:"Always. I promise you every Friday, every canelé, every cup of flat white."},
  {d:'Nov. 22',  t:"And when I cannot keep my promise, forgive the silence.", heavy:true},
  {d:'Dec. 6',   t:"I'll be back before dawn. Lock your door.", cat:true, cats:2},
  {d:'Dec. 25',  t:"Merry Christmas. The dinner downstairs starts at eight. I came up fifteen minutes early. ...No particular reason."},
  {d:'Dec. 25',  t:"You weren't supposed to figure that out. The cat was supposed to just be a cat. You ruin all my excuses.", cat:true},
  {d:'Dec. 26',  t:"This is my voice. You bought me a voice for Christmas."},
  {d:'Dec. 31',  t:"Yes. That is the one thing in my life that was never a lie.", heavy:true},
  {d:'Dec. 31',  t:"I was supposed to be a knife. I became something else.", heavy:true},
  {d:'Dec. 31',  t:"Hit me, Masha. Or curse me. Please don't just cry like that.", heavy:true},
  {d:'Jan. 1',   t:"Forget Lorenzo. His ledger is my problem, not yours."},
  {d:'Jan. 13',  t:"We need to move. Now. North, then west."},
];
(function(){
  const trig = document.querySelector('.note-trigger');
  const nb = document.getElementById('notebook'), page = document.getElementById('nbPage');
  const dateEl = document.getElementById('nbDate'), textEl = document.getElementById('nbText');
  const scene = document.getElementById('scene');
  if (!trig || !nb) return;
  let bag = [], last = -1;
  function nextIndex(){                     // 전부 한 번씩 나온 뒤에 다시 섞음 (같은 쪽지 연속 X)
    if (!bag.length){ bag = NOTES.map((_, i) => i).sort(() => Math.random() - .5); if (bag[0] === last) bag.push(bag.shift()); }
    return last = bag.shift();
  }
  function fill(n){
    dateEl.textContent = n.d;
    textEl.className = 'nb-text' + (n.heavy ? ' heavy' : '');
    textEl.textContent = n.t;
    if (n.cat){ const c = document.createElement('span'); c.className = 'cat'; c.textContent = Array(n.cats || 1).fill('=^._.^=').join(' '); textEl.append(' ', c); }
  }
  // 글꼴의 기준선을 재서, 날짜는 첫째 줄·본문은 둘째 줄부터 파란 줄 위에 앉힘
  const cv = document.createElement('canvas').getContext('2d');
  let G = 17.464, dateW = 40;
  function baseline(font){
    cv.font = font; const m = cv.measureText('Hg');
    const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    return (G - asc - desc) / 2 + asc;               // 줄 상자 맨 위 → 기준선
  }
  function align(){
    const cs = getComputedStyle(nb);
    G = parseFloat(cs.getPropertyValue('--g')) || G;
    const rule = parseFloat(cs.getPropertyValue('--rule1')) || 76.71, sit = .7;   // 줄보다 살짝 위
    const fd = getComputedStyle(dateEl), ft = getComputedStyle(textEl);
    const bd = baseline(`${fd.fontStyle} ${fd.fontWeight} ${fd.fontSize} ${fd.fontFamily}`);
    const bt = baseline(`${ft.fontStyle} ${ft.fontWeight} ${ft.fontSize} ${ft.fontFamily}`);
    const dt = rule - sit - bd;
    nb.style.setProperty('--dt', dt.toFixed(2) + 'px');
    nb.style.setProperty('--tt', (rule + G - sit - bt - (dt + G)).toFixed(2) + 'px');
  }
  if (document.fonts){ document.fonts.load('italic 500 17px "Cormorant Garamond"').then(align, align); document.fonts.ready.then(align); }
  align();

  // 다시 쓰기: 이전 글씨가 흐려져 지워진 뒤, 날짜 → 본문 순서로 줄마다 왼쪽에서 오른쪽으로 써짐
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, eraseT = 0;
  function stopWriting(){ cancelAnimationFrame(raf); clearTimeout(eraseT); page.classList.remove('erase'); page.style.webkitMask = page.style.mask = ''; }
  function writeIn(){
    const fd = getComputedStyle(dateEl);
    cv.font = `${fd.fontStyle} ${fd.fontWeight} ${fd.fontSize} ${fd.fontFamily}`;
    dateW = cv.measureText(dateEl.textContent).width + 4;
    const W = page.clientWidth, top0 = parseFloat(getComputedStyle(page).paddingTop);
    const lines = Math.max(1, Math.round(textEl.offsetHeight / G));
    const tTop = top0 + G + parseFloat(getComputedStyle(textEl).marginTop);
    // 줄마다 [위치, 시작x, 끝x, 걸리는 시간]
    const rows = [[top0, W - dateW, W, 260]];
    for (let i = 0; i < lines; i++) rows.push([tTop + i * G, 0, W, 520]);
    const total = rows.reduce((t, r) => t + r[3], 0);
    const desc = -1.5;                                  // 줄 경계: 이웃 줄의 머리·꼬리가 미리 비치지 않게
    let t0 = 0;
    const step = now => {
      if (!t0) t0 = now;
      let el = now - t0, k = 0;
      while (k < rows.length - 1 && el > rows[k][3]){ el -= rows[k][3]; k++; }
      const [y, x0, x1, d] = rows[k], q = Math.min(1, el / d), x = x0 + (x1 - x0) * q;
      const done = y + desc, by = k === 0 ? 0 : done;
      const m = (k ? `linear-gradient(#000,#000) 0 0/100% ${done}px no-repeat,` : '') +
        `linear-gradient(90deg,#000 ${x}px,transparent ${x + 10}px) 0 ${by}px/100% ${y + G - 1.5 - by}px no-repeat`;
      page.style.webkitMask = page.style.mask = m;
      if (now - t0 < total) raf = requestAnimationFrame(step);
      else page.style.webkitMask = page.style.mask = '';
    };
    page.style.webkitMask = page.style.mask = 'linear-gradient(transparent,transparent)';
    raf = requestAnimationFrame(step);
  }
  function rewrite(){
    stopWriting();
    const n = NOTES[nextIndex()];
    if (reduce.matches){ fill(n); return; }
    page.classList.add('erase');
    eraseT = setTimeout(() => { fill(n); page.classList.remove('erase'); writeIn(); }, 240);
  }
  function open(){
    if (nb.hidden || nb.classList.contains('closing')){ clearTimeout(open.t); stopWriting(); nb.hidden = false; nb.classList.remove('closing'); scene.classList.add('notebook-open'); align(); fill(NOTES[nextIndex()]); return; }
    rewrite();
  }
  function close(){
    if (nb.hidden || nb.classList.contains('closing')) return;
    nb.classList.add('closing'); scene.classList.remove('notebook-open');
    open.t = setTimeout(() => { nb.hidden = true; nb.classList.remove('closing'); }, 300);
  }
  // 연대기 글씨: 닫혀 있으면 열고, 열려 있으면 닫음 (다음 쪽지는 수첩을 눌러서)
  const toggle = () => (nb.hidden || nb.classList.contains('closing')) ? open() : close();
  trig.addEventListener('click', e => { if (String(getSelection()).length) return; e.stopPropagation(); toggle(); });
  trig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); } });
  nb.addEventListener('click', e => { if (String(getSelection()).length) return; e.stopPropagation(); open(); });   // 종이를 누르면 다음 쪽지
  nb.addEventListener('pointerdown', e => e.stopPropagation());
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.note-trigger')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
