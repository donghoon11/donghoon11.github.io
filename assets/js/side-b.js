(function () {
  function openDialog(button) {
    var dialog = document.getElementById(button.getAttribute('data-dialog'));
    var current = button.closest('dialog');
    if (current) { current.close(); }
    if (dialog && dialog.showModal && !dialog.open) { dialog.showModal(); dialog.scrollTop = 0; }
  }
  // delegated, so buttons outside the page body (the footer cat) work too
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-dialog]');
    if (button) { openDialog(button); }
  });
  document.querySelectorAll('dialog.step-dialog').forEach(function (dialog) {
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) { dialog.close(); }
    });
    dialog.querySelector('.step-dialog__close').addEventListener('click', function () {
      dialog.close();
    });
  });

  // The footer is parsed after this script, so the cat is set up once the page is ready.
  // The cat is away most of the time so it does not pull attention from the text.
  // Every so often it is simply there again, takes a few steps, and leaves.
  function startCat() {
    var cat = document.querySelector('.git-cat');
    if (!cat) { return; }
    var track = cat.parentElement;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var AWAY = 15000, STAY = 9000;
    var x = 0, dir = 1, mode = 'hidden', until = 0, leaveAt = 0, strolled = false, cooldown = 0, dashes = 0, last = 0;
    var px = null, py = null, focused = false, inView = true;
    function limit() { return Math.max(0, track.clientWidth - cat.offsetWidth); }
    function draw() {
      cat.style.transform = 'translateX(' + x.toFixed(1) + 'px) scaleX(' + dir + ')';
      cat.setAttribute('data-mode', mode);
    }
    // catching counts on press, so a cat that runs off before the button is released is still caught
    cat.addEventListener('pointerdown', function () { openDialog(cat); });
    if (still) { x = limit() / 2; mode = 'sit'; draw(); return; }
    document.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'mouse') { px = event.clientX; py = event.clientY; }
    });
    // keyboard: the cat comes out and waits while it has focus
    cat.addEventListener('focus', function () {
      focused = true;
      if (mode === 'hidden') { x = limit() / 2; }
      mode = 'sit'; draw();
    });
    cat.addEventListener('blur', function () { focused = false; leaveAt = window.performance.now() + 3000; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        // first visit a few seconds after the footer scrolls into view
        if (inView && mode === 'hidden') { until = window.performance.now() + 3000; }
      }).observe(track);
    }
    draw();
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!document.hidden && !focused && inView) {
        var max = limit();
        if (mode === 'hidden') {
          if (!until) { until = now + 3000; }
          if (now > until) {
            x = max * (0.15 + Math.random() * 0.7);
            dir = Math.random() < 0.5 ? 1 : -1;
            mode = 'sit'; until = now + 2500; leaveAt = now + STAY; strolled = false; dashes = 0;
          }
        } else {
          var box = cat.getBoundingClientRect();
          var cx = box.left + box.width / 2, cy = box.top + box.height / 2;
          var near = px !== null && Math.abs(px - cx) < 75 && Math.abs(py - cy) < 55;
          // it runs from the pointer three times, then sits down tired and can be caught
          if (near && mode !== 'dash' && dashes < 3 && now > cooldown) {
            mode = 'dash'; dashes += 1; dir = px < cx ? 1 : -1; until = now + 520;
          }
          if (mode === 'dash') {
            x += dir * 270 * dt;
            if (now > until) { mode = 'sit'; strolled = true; cooldown = now + 350; leaveAt = Math.max(leaveAt, now + 5000); }
          } else if (mode === 'walk') {
            x += dir * 34 * dt;
            if (now > until) { mode = 'sit'; }
          } else if (now > leaveAt && !near) {
            mode = 'hidden'; until = now + AWAY;
          } else if (!strolled && now > until) {
            mode = 'walk'; strolled = true; until = now + 2200;
          }
          if (x <= 0) { x = 0; dir = 1; }
          if (x >= max) { x = max; dir = -1; }
        }
        draw();
      }
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(function (now) { last = now; window.requestAnimationFrame(frame); });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startCat);
  } else {
    startCat();
  }
})();
