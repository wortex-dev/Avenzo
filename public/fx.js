// Effektlar qatlami. Kutubxona yuklanmasa o'yin baribir ishlaydi.
(() => {
  const tg = window.Telegram?.WebApp;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  const since = v => { try { return tg.isVersionAtLeast(v); } catch { return false; } };
  let muted = false;
  try { muted = localStorage.getItem('muted') === '1'; } catch {}

  const sounds = {};
  if (window.Howl) for (const n of ['tap', 'good', 'bad', 'win', 'open', 'tick', 'reward']) sounds[n] = new Howl({ src: [`/sfx/${n}.wav`] });

  const icons = () => window.lucide?.createIcons();
  function muteIcon() {
    $('mute').innerHTML = `<i data-lucide="${muted ? 'volume-x' : 'volume-2'}"></i>`;
    icons();
    if (!$('mute').firstElementChild || $('mute').firstElementChild.tagName === 'I') $('mute').textContent = muted ? '🔕' : '🔔';
  }

  function bolt(x, y) {
    if (calm) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'bolt');
    for (let k = 0; k < 5; k++) {
      const a = Math.random() * 6.28;
      const pts = [0, 1, 2, 3].map(i => {
        const r = i * 13, j = (Math.random() - .5) * 14 * (i ? 1 : 0);
        return `${x + Math.cos(a) * r - Math.sin(a) * j},${y + Math.sin(a) * r + Math.cos(a) * j}`;
      });
      const line = document.createElementNS(ns, 'polyline');
      line.setAttribute('points', pts.join(' '));
      svg.append(line);
    }
    document.body.append(svg);
    svg.animate([{ opacity: 1 }, { opacity: .2 }, { opacity: 1 }, { opacity: 0 }], 240).onfinish = () => svg.remove();
  }

  const lottieAt = (el, loop) => window.lottie?.loadAnimation({ container: el, renderer: 'svg', loop, autoplay: true, path: '/burst.json' });

  // BackButton: menyu yoki natija ekranini yopadi
  let sheetOpen = false, screen = 'load';
  function backButton() {
    if (!since('6.1')) return;
    if (sheetOpen || screen === 'result' || screen === 'game' || screen === 'wheel') tg.BackButton.show(); else tg.BackButton.hide();
  }
  function sheet(open) {
    if (open === sheetOpen) return;
    sheetOpen = open;
    const el = $('sheet'), veil = $('veil'), M = window.Motion;
    FX.sfx('open'); backButton();
    if (open) {
      el.hidden = veil.hidden = false;
      if (M && !calm) {
        M.animate(el, { y: ['100%', '0%'] }, { type: 'spring', stiffness: 320, damping: 32 });
        M.animate(veil, { opacity: [0, 1] }, { duration: .2 });
      }
    } else {
      const done = () => { if (!sheetOpen) el.hidden = veil.hidden = true; };
      if (M && !calm) {
        M.animate(veil, { opacity: [1, 0] }, { duration: .2 });
        M.animate(el, { y: ['0%', '100%'] }, { duration: .22 }).then(done);
      } else done();
    }
  }

  window.FX = {
    sfx(name) { if (!muted) sounds[name]?.play(); return !!sounds[name]; },
    get muted() { return muted; },
    screen(id) {
      screen = id; backButton(); icons();
      if (id === 'result') {
        $('celebrate').replaceChildren();
        if (!calm) lottieAt($('celebrate'), false);
        this.sfx('win');
        try { tg.HapticFeedback.notificationOccurred('success'); } catch {}
      }
    },
    rows(list) {
      const M = window.Motion;
      if (M && !calm && list.children.length) M.animate([...list.children].slice(0, 10), { opacity: [0, 1], x: [-14, 0] }, { delay: M.stagger(.035), duration: .3 });
    },
    // O'yin paytida tasodifan yopilib ketmasligi uchun
    playing(on) { if (since('6.2')) on ? tg.enableClosingConfirmation() : tg.disableClosingConfirmation(); },
  };

  function theme() {
    const light = tg?.colorScheme === 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    try {
      const bg = light ? '#eaf0ff' : '#070b24';
      tg.setBackgroundColor(bg); tg.setHeaderColor(since('6.9') ? bg : 'bg_color');
      if (since('7.10')) tg.setBottomBarColor(bg);
    } catch {}
  }
  theme();
  tg?.onEvent?.('themeChanged', theme);

  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || b.classList.contains('cell')) return;
    bolt(e.clientX, e.clientY);
    FX.sfx('tap');
    try { tg.HapticFeedback.selectionChanged(); } catch {}
    if (window.Motion && !calm) Motion.animate(b, { scale: [.93, 1] }, { type: 'spring', stiffness: 500, damping: 17 });
  });

  // Kartochka barmoqqa qarab biroz egiladi
  const card = document.querySelector('.card');
  card.addEventListener('pointermove', e => {
    if (calm) return;
    const r = card.getBoundingClientRect();
    card.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 3}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 2}deg)`;
  });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) card.addEventListener(ev, () => card.style.transform = '');

  $('mute').addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem('muted', muted ? '1' : '0'); } catch {}
    muteIcon();
  });
  $('help').addEventListener('click', () => sheet(true));
  $('veil').addEventListener('click', () => sheet(false));
  $('close').addEventListener('click', () => sheet(false));
  if (since('6.1')) tg.BackButton.onClick(() => sheetOpen ? sheet(false) : screen === 'result' ? $('back').click() : screen === 'wheel' ? $('wheelback').click() : screen === 'game' && $('exit').click());
  if (since('8.0') && tg.platform !== 'tdesktop') {
    $('a2hs').hidden = false;
    $('a2hs').addEventListener('click', () => tg.addToHomeScreen());
  }
  if (window.lottie && !calm) { const t = document.querySelector('#load .tree'); t.replaceChildren(); t.className = 'lottie'; lottieAt(t, true); }
  muteIcon(); icons();
})();
