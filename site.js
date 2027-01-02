/* Fear 2 Finish — site-wide: client popup + sticky mobile Apply bar.
   Popup rules (built to not be annoying):
   - Shows after 45 seconds OR 70% scroll, whichever comes first
   - Once per 14 days per visitor (localStorage), dismissing counts
   - Never on Apply, Thank You, or the testimonial share form
   - Esc / X / click outside / "Maybe later" all close it
*/
(function () {
  var path = location.pathname.replace(/\/$/, '');
  var skipPopup = /(apply|thank-you)(\.html)?$/.test(path) ||
    (path.indexOf('testimonials') !== -1 && location.hash === '#share');
  var KEY = 'f2f-client-popup-seen';
  var FOURTEEN_DAYS = 14 * 24 * 60 * 60 * 1000;

  function track(name) {
    if (typeof gtag === 'function') {
      gtag('event', name, { event_category: 'Client Popup', event_label: path || 'home' });
    }
  }
  function seenRecently() {
    try {
      var t = parseInt(localStorage.getItem(KEY), 10);
      return t && (Date.now() - t) < FOURTEEN_DAYS;
    } catch (e) { return false; }
  }
  function markSeen() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }

  function showPopup() {
    if (document.getElementById('f2f-popup')) return;
    markSeen();
    var overlay = document.createElement('div');
    overlay.className = 'popup-overlay';
    overlay.id = 'f2f-popup';
    overlay.innerHTML =
      '<div class="popup-card" role="dialog" aria-modal="true" aria-labelledby="popup-title">' +
        '<button class="popup-close" aria-label="Close">&times;</button>' +
        '<p class="eyebrow">Fear 2 Finish Endurance</p>' +
        '<h2 id="popup-title">Now Accepting New Coaching Clients</h2>' +
        '<p>Training for your first 5K, triathlon, marathon, or IRONMAN? ' +
        'Coaching built around discipline, mindset, and relentless consistency — ' +
        'for real athletes with real lives.</p>' +
        '<div class="buttons">' +
          '<a class="btn primary" href="apply.html" data-popup-apply>Apply Now</a>' +
          '<a class="btn secondary" href="coaching.html">See Coaching</a>' +
        '</div>' +
        '<button class="popup-later">Maybe later</button>' +
      '</div>';
    document.body.appendChild(overlay);
    track('popup_view');
    var closeBtn = overlay.querySelector('.popup-close');
    closeBtn.focus();
    function close(reason) {
      track(reason === 'apply' ? 'popup_apply_click' : 'popup_dismiss');
      overlay.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close('esc'); }
    document.addEventListener('keydown', onKey);
    closeBtn.addEventListener('click', function () { close('close'); });
    overlay.querySelector('.popup-later').addEventListener('click', function () { close('later'); });
    overlay.querySelector('[data-popup-apply]').addEventListener('click', function () { close('apply'); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close('outside'); });
  }

  if (!skipPopup && !seenRecently()) {
    var fired = false;
    function fire() { if (!fired) { fired = true; showPopup(); } }
    setTimeout(fire, 45000);
    window.addEventListener('scroll', function onScroll() {
      var max = document.documentElement.scrollHeight - innerHeight;
      if (max > 0 && (scrollY / max) > 0.70) {
        window.removeEventListener('scroll', onScroll);
        fire();
      }
    }, { passive: true });
  }

  /* Sticky mobile Apply bar — appears after scrolling, hidden on Apply/Thank You */
  if (!/(apply|thank-you)(\.html)?$/.test(path)) {
    var bar = document.createElement('div');
    bar.className = 'sticky-apply';
    bar.innerHTML =
      '<span>Now accepting clients</span>' +
      '<a href="apply.html">Apply Now</a>' +
      '<button aria-label="Dismiss apply bar">&times;</button>';
    document.body.appendChild(bar);
    bar.querySelector('button').addEventListener('click', function () {
      bar.remove();
      try { sessionStorage.setItem('f2f-sticky-hidden', '1'); } catch (e) {}
    });
    var hidden = false;
    try { hidden = sessionStorage.getItem('f2f-sticky-hidden') === '1'; } catch (e) {}
    if (hidden) { bar.remove(); }
    else {
      window.addEventListener('scroll', function () {
        bar.classList.toggle('visible', scrollY > 600);
      }, { passive: true });
    }
  }
})();

/* v17 Plan finder quiz, copy-link, social click tracking */
(function () {
  var plans = {
    starting: ["Starting Line — $79/mo", "Beginner structure, weekly accountability, and habit-building. Perfect for your first finish line."],
    foundation: ["Foundation — $149/mo", "Personalized TrainingPeaks programming with monthly adjustments for your first major goal."],
    performance: ["Performance — $249/mo", "Custom weekly programming, TrainingPeaks feedback, and race strategy for a breakthrough result."],
    accountability: ["Show Up: Accountability Partner — from $149/mo", "You don't need a plan, you need a partner. Daily check-ins, daily calls, or Coach Smitty showing up with you. Only 5 spots — see accountability.html."],
    elite: ["Elite Transformation — $349/mo", "Weekly calls, full race planning, fueling guidance, and premium accountability."]
  };
  var quiz = document.querySelector('.quiz-card');
  if (quiz) {
    var scores = {}, step = 1;
    var bar = quiz.querySelector('#quiz-progress-bar');
    var label = quiz.querySelector('#quiz-step-label');
    function paint() {
      if (bar) bar.style.width = (Math.min(step, 3) / 3 * 100) + '%';
      if (label) label.textContent = step > 3 ? 'Your result' : 'Question ' + step + ' of 3';
    }
    paint();
    quiz.addEventListener('click', function (e) {
      var btn = e.target.closest('.quiz-options button');
      if (btn) {
        scores[btn.dataset.points] = (scores[btn.dataset.points] || 0) + 1;
        var current = quiz.querySelector('[data-q="' + step + '"]');
        current.hidden = true; step++; paint();
        var next = quiz.querySelector('[data-q="' + step + '"]');
        if (next) { next.hidden = false; }
        else {
          var winner = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; })[0] || 'starting';
          quiz.querySelector('#quiz-plan-name').textContent = plans[winner][0];
          quiz.querySelector('#quiz-plan-desc').textContent = plans[winner][1];
          quiz.querySelector('.quiz-result').hidden = false;
          if (typeof gtag === 'function') gtag('event', 'plan_finder_result', { event_category: 'Plan Finder', event_label: winner });
        }
      }
      if (e.target.closest('.quiz-restart')) {
        scores = {}; step = 1; paint();
        quiz.querySelector('.quiz-result').hidden = true;
        quiz.querySelectorAll('.quiz-q').forEach(function (q, i) { q.hidden = i !== 0; });
      }
    });
  }
  document.querySelectorAll('.copy-link').forEach(function (b) {
    b.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy);
      b.textContent = 'Copied!';
      setTimeout(function () { b.textContent = 'Copy Link'; }, 2000);
    });
  });
  document.querySelectorAll('.social-icon[href]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (typeof gtag === 'function') gtag('event', 'social_click', { event_category: 'Social', event_label: a.getAttribute('aria-label') || a.href });
    });
  });
})();


/* v19 Resources search + category filter + pagination (9 per page) */
(function () {
  var grid = document.getElementById('resource-grid');
  if (!grid) return;
  var nav = document.getElementById('resource-pagination');
  var search = document.getElementById('resource-search');
  var empty = document.getElementById('resources-empty');
  var pills = Array.prototype.slice.call(document.querySelectorAll('.ed-pill'));
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.ed-card'));
  var PER_PAGE = 9, current = 1, filter = 'all', query = '';
  function matches(card) {
    var cats = (card.dataset.category || '').split(/\s+/);
    var hay = ((card.dataset.search || '') + ' ' + card.textContent).toLowerCase();
    var savedSlugs=[];try{savedSlugs=JSON.parse(localStorage.getItem('f2f-saved'))||[]}catch(e){}
    var slug=(card.getAttribute('href')||'').split('/').pop();
    return ((filter === 'all' || cats.indexOf(filter) !== -1) || (filter === 'saved' && savedSlugs.indexOf(slug) !== -1)) &&
           (!query || hay.indexOf(query) !== -1);
  }
  function render() {
    var visible = cards.filter(matches);
    var pages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
    if (current > pages) current = pages;
    cards.forEach(function (c) { c.style.display = 'none'; });
    visible.slice((current - 1) * PER_PAGE, current * PER_PAGE)
      .forEach(function (c) { c.style.display = ''; });
    if (empty) empty.hidden = visible.length !== 0;
    if (!nav) return;
    nav.innerHTML = '';
    if (pages <= 1) return;
    function btn(label, page, opts) {
      var b = document.createElement('button');
      b.textContent = label;
      if (opts && opts.disabled) b.disabled = true;
      if (opts && opts.current) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', function () {
        current = page; render();
        grid.scrollIntoView({ behavior: 'smooth' });
      });
      nav.appendChild(b);
    }
    btn('← Prev', current - 1, { disabled: current === 1 });
    for (var p = 1; p <= pages; p++) btn(String(p), p, { current: p === current });
    btn('Next →', current + 1, { disabled: current === pages });
  }
  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      pills.forEach(function (x) { x.classList.remove('is-active'); });
      pill.classList.add('is-active');
      filter = pill.dataset.filter; current = 1; render();
    });
  });
  if (search) search.addEventListener('input', function () {
    query = search.value.trim().toLowerCase(); current = 1; render();
  });
  render();
})();
