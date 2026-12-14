/* Prakhar & Kaushiki – Wedding Invitation interactions */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#5A1020', '#741C2C', '#D4AF37', '#C9A34A', '#E9A9B4', '#F2B8C0'];
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  /* ---------- Envelope opening ---------- */
  var env = $('#envelope-screen');
  $('#open-btn').addEventListener('click', function () {
    env.classList.add('open');
    startRain();
    setTimeout(function () { env.classList.add('gone'); }, 2400);
    setTimeout(function () {
      env.remove();
      document.body.classList.remove('locked');
      $('#main').classList.remove('hidden');
      $('#music-btn').classList.remove('hidden');
      $('#main').scrollIntoView();
      observeReveals();
    }, 3600);
  });

  /* ---------- Endless golden flower rain ----------
     Gold flowers, outlined flowers and sparkles fall continuously after the envelope opens. */
  var GOLDS = ['#D4AF37', '#C9A34A', '#E8CB6A', '#F3DE8A', '#B8902F'];
  function flowerSVG(color, type) {
    var body = '';
    if (type === 2) {
      body = '<path d="M20 2L24 16L38 20L24 24L20 38L16 24L2 20L16 16Z" fill="' + color + '"/>';
    } else {
      var fill = type === 0 ? 'fill="' + color + '"' : 'fill="none" stroke="' + color + '" stroke-width="1.6"';
      for (var i = 0; i < 5; i++) body += '<ellipse cx="20" cy="10" rx="6" ry="9" ' + fill + ' transform="rotate(' + i * 72 + ' 20 20)"/>';
      body += '<circle cx="20" cy="20" r="3.5" fill="' + (type === 0 ? '#FFF1A8' : color) + '"/>';
    }
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">' + body + '</svg>') + '")';
  }
  var activePetals = 0, MAX_PETALS = 30, rainTimer = null;
  function spawnPetal() {
    if (document.hidden || activePetals >= MAX_PETALS) return;
    var p = document.createElement('div'), s = rand(12, 30);
    p.className = 'petal';
    p.style.cssText = 'left:' + rand(0, 100) + 'vw;width:' + s + 'px;height:' + s + 'px;opacity:' + rand(0.55, 0.95).toFixed(2) +
      ';background-image:' + flowerSVG(GOLDS[Math.floor(rand(0, GOLDS.length))], Math.floor(rand(0, 3))) +
      ';--dx:' + rand(-120, 120) + 'px;--rot:' + rand(360, 900) + 'deg;animation-duration:' + rand(9, 16) + 's';
    activePetals++;
    p.addEventListener('animationend', function () { p.remove(); activePetals--; });
    document.body.appendChild(p);
  }
  function startRain() {
    if (rainTimer) return;
    for (var i = 0; i < 14; i++) setTimeout(spawnPetal, i * 200);
    rainTimer = setInterval(spawnPetal, reduce ? 1800 : 650); // never stops
  }

  /* ---------- Click-anywhere petals ---------- */
  document.addEventListener('click', function (e) {
    if (reduce || e.target.closest('a,button,input,textarea,select,.lightbox,.ph')) return;
    for (var i = 0; i < 10; i++) {
      var b = document.createElement('div');
      var a = (Math.PI * 2 * i) / 10, d = rand(40, 90);
      b.className = 'burst';
      b.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:10px;height:10px;background:' + (i % 2 ? '#D4AF37' : '#741C2C') +
        ';--dx:' + Math.cos(a) * d + 'px;--dy:' + Math.sin(a) * d + 'px';
      document.body.appendChild(b);
      setTimeout(function (n) { n.remove(); }.bind(null, b), 950);
    }
  });

  /* ---------- Floating golden particles ---------- */
  if (!reduce) {
    for (var k = 0; k < 14; k++) {
      var g = document.createElement('div');
      g.className = 'dust';
      g.style.cssText = 'left:' + rand(0, 100) + 'vw;bottom:-10px;animation-duration:' + rand(14, 28) + 's;animation-delay:' + rand(0, 15) + 's';
      document.body.appendChild(g);
    }
  }

  /* ---------- Scroll reveal ---------- */
  function observeReveals() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Heart gallery (27 square photos) ----------
     Replace files in assets/photos/ named photo-01.jpg … photo-27.jpg */
  var HEART = [[0,1,1,0,1,1,0],[1,1,1,1,1,1,1],[1,1,1,1,1,1,1],[0,1,1,1,1,1,0],[0,0,1,1,1,0,0],[0,0,0,1,0,0,0]];
  var photos = [], heart = $('#heart'), n = 0;
  function placeholder(i) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#741C2C"/><text x="200" y="215" font-size="90" text-anchor="middle" fill="#D4AF37">♥ ' + i + '</text></svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  HEART.forEach(function (row) {
    row.forEach(function (on) {
      var cell;
      if (!on) { cell = document.createElement('div'); cell.className = 'sp'; }
      else {
        n++;
        var idx = n - 1, num = ('0' + n).slice(-2);
        cell = document.createElement('button');
        cell.className = 'ph'; cell.type = 'button'; cell.setAttribute('role', 'listitem');
        cell.setAttribute('aria-label', 'Open photo ' + n);
        var img = new Image();
        img.loading = 'lazy'; img.alt = 'Prakhar and Kaushiki – special moment ' + n;
        img.src = 'assets/photos/photo-' + num + '.webp';
        img.onerror = function () { this.onerror = null; this.src = placeholder(this.dataset.n); };
        img.dataset.n = n;
        cell.appendChild(img);
        photos.push(img);
        cell.addEventListener('click', function () { openLB(idx); });
      }
      heart.appendChild(cell);
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lb-img'), cur = 0, startX = 0;
  function show(i) {
    cur = (i + photos.length) % photos.length;
    lbImg.src = photos[cur].currentSrc || photos[cur].src;
    lbImg.alt = photos[cur].alt;
  }
  function openLB(i) { show(i); lb.classList.remove('hidden'); document.body.classList.add('locked'); }
  function closeLB() { lb.classList.add('hidden'); document.body.classList.remove('locked'); }
  $('.lb-close').addEventListener('click', closeLB);
  $('.lb-prev').addEventListener('click', function () { show(cur - 1); });
  $('.lb-next').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLB(); });
  document.addEventListener('keydown', function (e) {
    if (lb.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  lb.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(dx < 0 ? cur + 1 : cur - 1);
  });

  /* ---------- Countdown to 26 Jan 2027, 11:30 PM IST ---------- */
  var target = new Date('2027-01-26T23:30:00+05:30').getTime();
  function tick() {
    var diff = target - Date.now();
    if (diff <= 0) {
      $('#timer').classList.add('hidden'); $('#done').classList.remove('hidden'); clearInterval(timer); return;
    }
    $('#d').textContent = Math.floor(diff / 864e5);
    $('#h').textContent = Math.floor(diff / 36e5) % 24;
    $('#m').textContent = Math.floor(diff / 6e4) % 60;
    $('#s').textContent = Math.floor(diff / 1e3) % 60;
  }
  var timer = setInterval(tick, 1000); tick();

  /* ---------- Music (only on user click) ---------- */
 
  /* ---------- Background Wedding Music (Auto Play) ---------- */
  var audio = $('#music');

  // Set continuous background playback
  audio.loop = true;
  audio.volume = 0.7;

  // Try autoplay immediately when website loads
  var musicStarted = false;

  function startMusic() {
    if (musicStarted) return;

    audio.play().then(function () {
      musicStarted = true;
    }).catch(function () {
      // Browser blocked autoplay.
      // Music will start after the visitor clicks Open Now.
    });
  }

  // Attempt autoplay on page load
  startMusic();

  // Start music automatically when envelope is opened
  $('#open-btn').addEventListener('click', function () {
    if (!musicStarted) {
      audio.play().then(function () {
        musicStarted = true;
      }).catch(function (error) {
        console.log('Music playback could not start:', error);
      });
    }
  });


  /* ---------- Back to top ---------- */
  var top = $('#top-btn');
  window.addEventListener('scroll', function () {
    top.classList.toggle('hidden', window.scrollY < 600 || document.body.classList.contains('locked'));
  }, { passive: true });
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
})();
