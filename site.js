(function () {
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero video: pause button, and no autoplay for reduced motion */
  var hv = document.querySelector('.hero-video');
  var tg = document.querySelector('.vid-toggle');
  function setBtn(playing) {
    if (!tg) return;
    tg.textContent = playing ? 'Pause video' : 'Play video';
    tg.setAttribute('aria-pressed', playing ? 'false' : 'true');
  }
  if (hv) {
    if (reduce) { hv.removeAttribute('autoplay'); hv.pause(); setBtn(false); }
    hv.addEventListener('play', function () { setBtn(true); });
    hv.addEventListener('pause', function () { setBtn(false); });
    if (tg) tg.addEventListener('click', function () { hv.paused ? hv.play() : hv.pause(); });
  }

  /* Carousel arrows */
  document.querySelectorAll('.arr').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var rail = document.getElementById(btn.getAttribute('aria-controls'));
      if (!rail) return;
      var item = rail.querySelector('li');
      var step = item ? item.getBoundingClientRect().width + 16 : 300;
      var n = Math.max(1, Math.floor(rail.clientWidth / step));
      rail.scrollBy({ left: Number(btn.dataset.dir) * step * n, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  function updateArrows(rail) {
    var head = rail.previousElementSibling;
    if (!head) return;
    var btns = head.querySelectorAll('.arr');
    if (btns.length !== 2) return;
    btns[0].disabled = rail.scrollLeft < 4;
    btns[1].disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 60;
  }
  document.querySelectorAll('.rail').forEach(function (rail) {
    updateArrows(rail);
    rail.addEventListener('scroll', function () { updateArrows(rail); }, { passive: true });
    rail.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var item = rail.querySelector('li');
      var step = item ? item.getBoundingClientRect().width + 16 : 300;
      rail.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  window.addEventListener('resize', function () { document.querySelectorAll('.rail').forEach(updateArrows); });

  /* Back views: load on first hover, focus or tap; tap toggles on touch screens */
  document.querySelectorAll('.card.has-back figure').forEach(function (fig) {
    var back = fig.querySelector('img.back');
    function load() { if (back && back.dataset.src) { back.src = back.dataset.src; back.removeAttribute('data-src'); } }
    fig.addEventListener('mouseenter', load);
    fig.addEventListener('focus', load);
    fig.addEventListener('touchstart', load, { passive: true });
    fig.addEventListener('click', function () { load(); fig.classList.toggle('flip'); });
    fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); load(); fig.classList.toggle('flip'); } });
  });

  /* Reels: play only while on screen */
  var reels = document.querySelectorAll('.reel video');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && en.intersectionRatio > 0.6) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: [0, 0.6, 1] });
    reels.forEach(function (v) { io.observe(v); });
  } else {
    reels.forEach(function (v) { v.setAttribute('controls', ''); });
  }
})();
