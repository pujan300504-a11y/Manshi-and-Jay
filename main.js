/* Harsh & Krupa invitation — behaviour. Timelines are ported 1:1 from the original site. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- EDIT THESE ---------- */
  var CONFIG = {
    muhurat: '2027-02-14T17:30:00+05:30',   // countdown target
    whatsapp: '919800000000',               // RSVP goes here (country code + number)
    groom: 'Harsh', bride: 'Krupa',
    events: [
      ['Ganesh Sthapana', 'ગણેશ સ્થાપના'], ['Mehendi', 'મહેંદી'], ['Pithi', 'પીઠી'],
      ['Garba Raas', 'ગરબા રાસ'], ['Hast Melap', 'હસ્તમેળાપ']
    ]
  };

  gsap.registerPlugin(ScrollTrigger, SplitText);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---------- Lenis smooth scroll (same settings as original) ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  var lenis = new Lenis({ autoRaf: false, lerp: reduce ? 1 : 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.15 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  /* ---------- Hero: initial (hidden) state ---------- */
  if (!reduce) {
    gsap.set('.hero-rise', { yPercent: 150 });
    gsap.set('.hero-write', { clipPath: 'inset(-10% 100% -10% 0%)' });
    gsap.set('.hero-fade', { opacity: 0, y: 14 });
    gsap.set('.hero-img', { scale: 1.14 });
    gsap.set('.hero-toran', { yPercent: -100 });
  }

  function playHero() {
    if (reduce) return;
    var hero = $('.hero-copy').closest('section');
    gsap.timeline()
      .to('.hero-img', { scale: 1, duration: 3.2, ease: 'power2.out' }, 0)
      .to('.hero-toran', { yPercent: 0, duration: 1.6, ease: 'elastic.out(1, 0.55)' }, 0.1)
      .to('.hero-rise', { yPercent: 0, duration: 1.5, stagger: 0.12, ease: 'expo.out' }, 0.35)
      .to('.hero-write', { clipPath: 'inset(-10% 0% -10% 0%)', clearProps: 'clipPath', duration: 1.5, stagger: 0.35, ease: 'power2.inOut' }, 0.5)
      .to('.hero-fade', { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: 'power3.out' }, 0.9);
    gsap.to('.hero-copy', { y: -60, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-pan', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }


  /* ---------- Background music (put your file at audio/music.mp3) ---------- */
  var MUSIC_SRC = 'music.mp3';
  var audio = new Audio(); audio.src = MUSIC_SRC; audio.loop = true; audio.preload = 'auto'; audio.volume = 0;
  var musicBtn = $('#musicBtn'), musicOn = false, musicReady = false, released = false, bars = $$('span > span', musicBtn);
  function fadeTo(v) {
    gsap.to(audio, { volume: v, duration: v > 0 ? 2.5 : 0.8, ease: 'sine.inOut', onComplete: function () { if (v === 0) audio.pause(); } });
  }
  function paintMusic() {
    musicBtn.setAttribute('aria-label', musicOn ? 'Pause music' : 'Play music');
    bars.forEach(function (b, k) {
      b.style.height = musicOn ? '100%' : '30%';
      b.style.animation = musicOn ? 'eq 0.' + (7 + k) + 's ease-in-out ' + (0.12 * k) + 's infinite alternate' : 'none';
    });
  }
  function playMusic() {
        return audio.play().then(function () { musicOn = true; if (released) musicBtn.hidden = false; fadeTo(0.75); paintMusic(); return true; }).catch(function () { musicOn = false; paintMusic(); return false; });
  }
  audio.addEventListener('canplaythrough', function () { musicReady = true; if (released) musicBtn.hidden = false; if (opened && !musicOn) playMusic(); }, { once: true });
  audio.addEventListener('error', function () { musicReady = false; musicBtn.hidden = true; }, { once: true });
  musicBtn.addEventListener('click', function () { if (musicOn) { musicOn = false; fadeTo(0); paintMusic(); } else playMusic(); });

  /* ---------- Door intro (exact timeline) ---------- */
  var door = $('[aria-label="Invitation door"]');
  var card = $('.door-card'), win = $('.door-card > div[style*="perspective"]');
  var opened = false;

  if (!reduce) {
    gsap.timeline({ delay: 0.2 })
      .from('.door-card', { y: 26, scale: 0.97, opacity: 0, duration: 1.8, ease: 'power3.out' })
      .from('.door-copy > *', { y: 16, opacity: 0, stagger: 0.12, duration: 1.2, ease: 'power3.out' }, 0.7);
    gsap.to('.seam', { opacity: 0.55, duration: 1.8, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2 });
  }

  function release() { root.classList.remove('is-locked'); lenis.start(); playHero(); released = true; if (musicReady || musicOn) musicBtn.hidden = false; }
  function doorDone() { door.style.display = 'none'; ScrollTrigger.refresh(); }

  function openDoor() {
    if (opened) return; opened = true;
    playMusic();
    if (reduce) { release(); gsap.to(door, { opacity: 0, duration: .6, onComplete: doorDone }); return; }
    gsap.killTweensOf('.seam');
    var W = window.innerWidth, H = window.innerHeight;
    var i = card.getBoundingClientRect(), s = win.getBoundingClientRect();
    var o = 1.08 * Math.max(W / s.width, H / s.height);
    var l = s.left - i.left + s.width / 2, d = s.top - i.top + s.height / 2;
    gsap.set(card, { transformOrigin: l + 'px ' + d + 'px', force3D: true });
    gsap.set('.door-glow, .door-rays', { left: s.left + s.width / 2, top: s.top + s.height / 2 });
    gsap.timeline({ onComplete: doorDone, defaults: { overwrite: 'auto' } })
      .to('.door-copy > *', { opacity: 0, y: -12, duration: 0.7, stagger: 0.06, ease: 'power2.out' }, 0)
      .to('.door-shadow, .diya-glow', { opacity: 0, duration: 0.8, ease: 'sine.out' }, 0)
      .to('.seam', { opacity: 1, scaleX: 2.4, duration: 0.5, ease: 'power2.out' }, 0)
      .to('.leaf-l', { rotateY: 6, duration: 0.45, ease: 'sine.out' }, 0.1)
      .to('.leaf-r', { rotateY: -6, duration: 0.45, ease: 'sine.out' }, 0.1)
      .to('.leaf-l', { rotateY: 104, duration: 2.4, ease: 'power2.inOut' }, 0.5)
      .to('.leaf-r', { rotateY: -104, duration: 2.4, ease: 'power2.inOut' }, 0.5)
      .to('.leaf-shade', { opacity: 0.55, duration: 2, ease: 'sine.in' }, 0.6)
      .to('.seam', { opacity: 0, duration: 0.9, ease: 'sine.in' }, 0.8)
      .fromTo('.way-light', { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'sine.out' }, 0.5)
      .fromTo('.door-rays', { opacity: 0, scale: 0.4 }, { opacity: 0.9, scale: 1, duration: 2.2, ease: 'sine.out' }, 0.7)
      .fromTo('.door-glow', { opacity: 0, scale: 0.25 }, { opacity: 0.75, scale: 0.55, duration: 1.8, ease: 'sine.out' }, 0.6)
      .to(card, { x: W / 2 - (s.left + s.width / 2), y: H / 2 - (s.top + s.height / 2), scale: o, duration: 3, ease: 'power3.inOut' }, 1)
      .to('.door-glow', { scale: 4.2, opacity: 1, duration: 1.5, ease: 'sine.inOut' }, 2.5)
      .to('.door-rays', { opacity: 0, duration: 1.2, ease: 'sine.in' }, 2.8)
      .to('.door-veil', { opacity: 1, duration: 0.9, ease: 'sine.inOut' }, 3.1)
      .add(release, 3.8)
      .to(door, { opacity: 0, duration: 1.5, ease: 'sine.inOut' }, 3.9);
  }
  $('[aria-label="Open the door to enter the invitation"]').addEventListener('click', openDoor);

  /* ---------- Atmosphere: tint, blurred backdrop, reveals, write, lines ---------- */
  (function () {
    var main = document.getElementById('invite');
    var layers = $$('.backdrop-layer'), cur = 0, tint = '', art = '';
    var update = function () {
      var mid = 0.5 * window.innerHeight;
      var pick = function (attr) {
        return $$('[' + attr + ']').find(function (el) { var r = el.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
      };
      var t = pick('data-tint') && pick('data-tint').dataset.tint;
      if (t && t !== tint) { tint = t; gsap.to(main, { backgroundColor: t, duration: reduce ? 0 : 1.2, ease: 'sine.inOut', overwrite: true }); }
      var a = pick('data-art') && pick('data-art').dataset.art;
      if (a && a !== art) {
        art = a;
        var nx = layers[1 - cur];
        nx.style.backgroundImage = 'url(' + a + ')';
        gsap.to(nx, { opacity: 1, duration: reduce ? 0 : 1.6, ease: 'sine.inOut', overwrite: true });
        gsap.to(layers[cur], { opacity: 0, duration: reduce ? 0 : 1.6, ease: 'sine.inOut', overwrite: true });
        cur = 1 - cur;
      }
    };
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
    update();
    if (reduce) return;

    gsap.set('[data-reveal]', { opacity: 0, y: 26 });
    ScrollTrigger.batch('[data-reveal]', { start: 'top 84%', onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: 'power3.out', overwrite: true }); } });
    gsap.set('[data-write]', { clipPath: 'inset(-10% 100% -10% 0%)' });
    ScrollTrigger.batch('[data-write]', { start: 'top 84%', onEnter: function (els) { gsap.to(els, { clipPath: 'inset(-10% 0% -10% 0%)', clearProps: 'clipPath', duration: 1.5, stagger: 0.3, ease: 'power2.inOut', delay: 0.2 }); } });
    document.fonts.ready.then(function () {
      $$('[data-lines]').forEach(function (el) {
        SplitText.create(el, {
          type: 'lines', mask: 'lines', linesClass: 'line-mask', autoSplit: true,
          onSplit: function (self) {
            return gsap.from(self.lines, { yPercent: 110, duration: 1.4, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
          }
        });
      });
      ScrollTrigger.refresh();
    });
  })();

  if (!reduce) {
    /* ---------- Ganesh / invocation ---------- */
    gsap.from('.ganesh', { y: 50, scale: 0.92, opacity: 0, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: '.ganesh', start: 'top 85%' } });
    gsap.fromTo('.ganesh-glow', { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 2.4, ease: 'sine.out', scrollTrigger: { trigger: '.ganesh', start: 'top 80%' } });
    gsap.to('.ganesh', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: $('.ganesh').closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });

    /* ---------- Couple ---------- */
    var couple = $('.arch-scene').closest('section');
    gsap.timeline({ scrollTrigger: { trigger: $('.arch-scene', couple), start: 'top 78%', end: 'bottom 70%', scrub: 1 } })
      .fromTo($('.arch-window', couple), { clipPath: 'inset(38% 18% 0% 18%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out' }, 0)
      .fromTo($('.arch-img', couple), { scale: 1.3 }, { scale: 1, ease: 'power2.out' }, 0)
      .fromTo($$('.arch-scene svg', couple), { opacity: 0 }, { opacity: 0.8, ease: 'none' }, 0.5);

    /* ---------- Events (arch articles) ---------- */
    $$('#events article').forEach(function (art) {
      var scene = $('.arch-scene', art);
      if (!scene) return;
      gsap.timeline({ scrollTrigger: { trigger: scene, start: 'top 85%', end: 'center 50%', scrub: 1 } })
        .fromTo($('.arch-window', art), { clipPath: 'inset(30% 12% 0% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out' }, 0)
        .fromTo($('.arch-img', art), { scale: 1.28, yPercent: 6 }, { scale: 1.04, yPercent: 0, ease: 'power2.out' }, 0)
        .fromTo($$('.arch-scene svg', art), { opacity: 0 }, { opacity: 0.8, ease: 'none' }, 0.4);
    });

    /* ---------- Garba (pinned) ---------- */
    var gArt = $('.g-pin').closest('article'), frame = $('.g-frame', gArt);
    gsap.timeline({ scrollTrigger: { trigger: '.g-pin', start: 'top top', end: '+=140%', pin: true, scrub: 1, invalidateOnRefresh: true } })
      .to('.g-intro', { opacity: 0, y: -40, duration: 0.3, ease: 'power1.in' }, 0)
      .fromTo(frame,
        { width: '84%', height: function () { return 0.84 * frame.parentElement.clientWidth * (1199 / 1312); }, '--ms': 100 },
        { width: '100%', height: '100%', '--ms': 150, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo('.g-img', { scale: 1.25 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo('.g-shade', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.65)
      .fromTo('.g-copy > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.4 }, 0.75)
      .to({}, { duration: 0.25 });

    /* ---------- Closing ---------- */
    var closingImg = $('.closing-img');
    if (closingImg) {
    var closing = closingImg.closest('section');
    gsap.fromTo('.closing-img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: closing, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.from('.closing-copy > *', { y: 30, opacity: 0, stagger: 0.12, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.closing-copy', start: 'top 80%' } });
    gsap.fromTo('.sign', { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% 0% -20% 0%)', clearProps: 'clipPath', duration: 1.6, stagger: 0.45, ease: 'power2.inOut', scrollTrigger: { trigger: '.closing-foot', start: 'top 70%' } });
    }
  } else {
    gsap.set('.g-frame', { width: '100%', height: '100%', '--ms': 150 });
    gsap.set('.g-intro', { opacity: 0 });
  }

  /* ---------- Countdown ---------- */
  (function () {
    var cells = $$('.grid-cols-4 .num');
    var parts = [864e5, 36e5, 6e4, 1e3];
    var tick = function () {
      var left = Math.max(0, new Date(CONFIG.muhurat).getTime() - Date.now());
      cells.forEach(function (c, k) { var n = Math.floor(left / parts[k]); left -= n * parts[k]; c.textContent = String(n).padStart(2, '0'); });
    };
    tick(); setInterval(tick, 1000);
  })();

  /* ---------- RSVP -> WhatsApp ---------- */
  (function () {
    var form = $('#rsvp form'); if (!form) return;
    var attending = true, guests = 2, sel = CONFIG.events.map(function () { return true; });
    var name = $('input', form), note = $('textarea', form), count = $('.tabular-nums', form);
    var toggle = $('.grid-cols-2', form), tBtns = $$('button', toggle);
    var guestsRow = count.closest('.flex.items-center.justify-between');
    var chipsWrap = $('fieldset', form), chips = $$('fieldset button', form);
    var ON = 'bg-kumkum text-paper-2', OFF = 'text-ink-soft hover:text-ink';
    function paintToggle() {
      tBtns.forEach(function (b, k) {
        var on = (k === 0) === attending;
        b.setAttribute('aria-pressed', on);
        b.classList.toggle('bg-kumkum', on); b.classList.toggle('text-paper-2', on);
        b.classList.toggle('text-ink-soft', !on);
      });
      guestsRow.style.display = chipsWrap.style.display = attending ? '' : 'none';
    }
    function paintChips() {
      chips.forEach(function (b, k) {
        b.setAttribute('aria-pressed', sel[k]);
        ['border-kumkum', 'bg-kumkum/8', 'text-kumkum'].forEach(function (c) { b.classList.toggle(c, sel[k]); });
        ['border-line', 'text-ink-soft'].forEach(function (c) { b.classList.toggle(c, !sel[k]); });
      });
    }
    tBtns[0].onclick = function () { attending = true; paintToggle(); };
    tBtns[1].onclick = function () { attending = false; paintToggle(); };
    $('[aria-label="Fewer guests"]', form).onclick = function () { guests = Math.max(1, guests - 1); count.textContent = guests; };
    $('[aria-label="More guests"]', form).onclick = function () { guests = Math.min(12, guests + 1); count.textContent = guests; };
    chips.forEach(function (b, k) { b.onclick = function () { sel[k] = !sel[k]; paintChips(); }; });
    paintToggle(); paintChips();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var list = CONFIG.events.filter(function (_, k) { return sel[k]; }).map(function (ev) { return '• ' + ev[0] + ' (' + ev[1] + ')'; });
      var msg = note.value.trim() ? '\n' + note.value.trim() : '';
      var lines = attending
        ? ['જય શ્રી કૃષ્ણ 🙏', 'RSVP for the wedding of ' + CONFIG.groom + ' & ' + CONFIG.bride, '', 'Name: ' + name.value, 'Guests: ' + guests, 'Attending:'].concat(list, [msg])
        : ['જય શ્રી કૃષ્ણ 🙏', name.value + ' will not be able to attend, but sends love and blessings to ' + CONFIG.groom + ' & ' + CONFIG.bride + '.', msg];
      window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(lines.join('\n').trim()), '_blank', 'noopener');
    });
  })();
})();
