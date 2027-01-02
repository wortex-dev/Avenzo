// Effektlar qatlami. Kutubxona yuklanmasa o'yin baribir ishlaydi.
(() => {
  const tg = window.Telegram?.WebApp;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  const since = v => { try { return tg.isVersionAtLeast(v); } catch { return false; } };
  let muted = false;
  try { muted = localStorage.getItem('muted') === '1'; } catch {}

  const sounds = {};
  // Howler sekin yuklansa ham ilova kutib turmaydi
  const loadSounds = () => { if (window.Howl) for (const n of ['tap', 'good', 'bad', 'win', 'open', 'tick', 'reward']) sounds[n] ||= new Howl({ src: [`/sfx/${n}.wav`] }); };
  loadSounds();
  document.getElementById('howler')?.addEventListener('load', loadSounds);

  // Sehrli zarralar: bitta tayyor to'plam qayta ishlatiladi, telefon qiynalmaydi
  const GLYPH = ['✦', '★', '●', '✦', '❄'], COLOR = ['#ffd76a', '#fff', '#7fe7ff', '#ff8ac4', '#8dffb0'];
  const pool = Array.from({ length: 36 }, (_, i) => { const p = document.createElement('i'); p.className = 'fxp'; p.setAttribute('aria-hidden', 'true'); p.textContent = GLYPH[i % 5]; p.style.color = COLOR[i % 5]; document.body.append(p); return p; });
  let next = 0;
  function burst(x, y, n, reach) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const p = pool[next++ % pool.length], a = (i / n + Math.random() * .1) * Math.PI * 2, d = reach * (.5 + Math.random() * .7);
      p.animate([
        { transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 1 },
        { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) scale(1.3) rotate(140deg)`, opacity: 1, offset: .6 },
        { transform: `translate(${x + Math.cos(a) * d * 1.15}px,${y + Math.sin(a) * d * 1.15 + 30}px) scale(.2) rotate(240deg)`, opacity: 0 },
      ], { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.2,.8,.4,1)' });
    }
  }
  // Mukofot olinganda katta otashin
  const party = () => [[.5, .4, 18, 150], [.2, .3, 9, 90], [.8, .3, 9, 90]].forEach(([x, y, n, r], i) => setTimeout(() => burst(innerWidth * x, innerHeight * y, n, r), i * 130));

  function muteIcon() { $('mute').replaceChildren(icon(muted ? 'belloff' : 'bell')); }

  // BackButton: menyu yoki natija ekranini yopadi
  let sheetOpen = false, screen = 'load', over = null;
  function backButton() {
    if (!since('6.1')) return;
    if (over || sheetOpen || screen === 'result' || screen === 'game' || screen === 'wheel' || screen === 'business' || screen === 'chats') tg.BackButton.show(); else tg.BackButton.hide();
  }
  function sheet(open) {
    if (open === sheetOpen) return;
    sheetOpen = open;
    FX.sfx('open'); backButton();
    $('sheet').hidden = $('veil').hidden = !open;
  }

  /* ---------- Fon musiqasi ---------- */
  let song, musicOn = true, hushed = false;
  try { musicOn = localStorage.getItem('music') !== '0'; } catch {}
  function playSong() {
    $('music').replaceChildren(icon(musicOn ? 'music' : 'musicoff'));
    if (!song) return;
    if (musicOn && !hushed && !document.hidden) song.play().catch(() => {});
    else song.pause();
  }
  // Brauzer musiqani faqat birinchi bosishdan keyin qo'yishga ruxsat beradi
  document.addEventListener('pointerdown', () => {
    if (!song) { song = new Audio('/sfx/winter.mp3'); song.loop = true; song.volume = .35; }
    playSong();
  }, { once: true });
  document.addEventListener('visibilitychange', playSong);
  queueMicrotask(playSong);

  window.FX = {
    toggleMusic() { musicOn = !musicOn; try { localStorage.setItem('music', musicOn ? '1' : '0'); } catch {} playSong(); },
    hush(v) { hushed = v; playSong(); },
    sfx(name) { if (name === 'reward' || name === 'win') party(); if (!muted) sounds[name]?.play(); return !!sounds[name]; },
    get muted() { return muted; },
    overlay(close) { over = close; backButton(); },
    screen(id) {
      screen = id; backButton();
      if (id === 'result') { this.sfx('win'); try { tg.HapticFeedback.notificationOccurred('success'); } catch {} }
    },
    // O'yin paytida tasodifan yopilib ketmasligi uchun
    playing(on) { if (since('6.2')) on ? tg.enableClosingConfirmation() : tg.disableClosingConfirmation(); },
  };

  try {
    tg.setBackgroundColor('#070709'); tg.setHeaderColor(since('6.9') ? '#070709' : 'bg_color');
    if (since('7.10')) tg.setBottomBarColor('#070709');
  } catch {}

  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || b.matches('.cell,.pad,.flip')) return;
    FX.sfx('tap');
    try { tg.HapticFeedback.impactOccurred('medium'); } catch {}
    if (calm) return;
    // Tugma jeledek siqilib qaytadi va uchqun sachratadi
    b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9,.94)' }, { transform: 'scale(1.06,1.03)' }, { transform: 'scale(.98)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
    burst(e.clientX, e.clientY, 7, 46);
    // Tugma ichidagi yorug'lik to'lqini
    const r = b.getBoundingClientRect(), dot = document.createElement('span');
    dot.className = 'ripple'; dot.style.left = e.clientX - r.left + 'px'; dot.style.top = e.clientY - r.top + 'px';
    const cs = getComputedStyle(b);
    if (cs.position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden';
    b.append(dot);
    dot.animate([{ transform: 'scale(1)', opacity: .28 }, { transform: `scale(${Math.max(r.width, r.height) / 8})`, opacity: 0 }], { duration: 450, easing: 'ease-out' }).onfinish = () => dot.remove();
  }, { passive: true });

  $('mute').addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem('muted', muted ? '1' : '0'); } catch {}
    muteIcon(); playSong();
  });
  $('help').addEventListener('click', () => sheet(true));
  $('veil').addEventListener('click', () => sheet(false));
  $('close').addEventListener('click', () => sheet(false));
  if (since('6.1')) tg.BackButton.onClick(() => over ? over() : sheetOpen ? sheet(false) : screen === 'result' ? $('back').click() : screen === 'wheel' ? $('wheelback').click() : screen === 'business' ? $('bizback').click() : screen === 'chats' ? $('chatsback').click() : screen === 'game' && $('exit').click());
  if (since('8.0') && tg.platform !== 'tdesktop') {
    $('a2hs').hidden = false;
    $('a2hs').addEventListener('click', () => tg.addToHomeScreen());
  }
  muteIcon();
})();
