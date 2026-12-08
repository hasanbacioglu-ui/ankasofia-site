// AnkaSofia — etkileşim ve scroll animasyonları
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var still = function () { return reduce.matches; };
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var hasIO = 'IntersectionObserver' in window;

  // Görünür olunca bir kez sınıf ekle (ilk ekrandakiler anında açılır + scroll yedeği)
  var pendingReveals = [];
  var flushVisible = function () {
    var vh = window.innerHeight || 900;
    pendingReveals = pendingReveals.filter(function (item) {
      if (item.el.classList.contains(item.cls)) return false;
      var r = item.el.getBoundingClientRect();
      if (r.top < vh * 0.98 && r.bottom > 0) {
        item.el.classList.add(item.cls);
        if (item.io) item.io.unobserve(item.el);
        return false;
      }
      return true;
    });
  };
  window.addEventListener('scroll', flushVisible, { passive: true });

  function revealOnSee(els, cls, opts) {
    if (!els.length) return;
    if (!hasIO || still()) {
      els.forEach(function (el) { el.classList.add(cls); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add(cls);
          io.unobserve(en.target);
        }
      });
    }, opts);
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < (window.innerHeight || 900) * 0.98 && r.bottom > 0) {
        el.classList.add(cls);
      } else {
        io.observe(el);
        pendingReveals.push({ el: el, cls: cls, io: io });
      }
    });
  }

  // ---------- Menü ----------
  var nav = $('#nav');
  var toggle = $('#navToggle');
  var menu = $('#navMenu');
  var closeMenu = function () {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Menüyü aç');
  };

  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    });
    menu.addEventListener('click', closeMenu);
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // Hangi bölümdeyiz? İlgili menü bağlantısı yeşil kalır
  var spyLinks = $$('.nav-link');
  var spySections = spyLinks.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
  var spyUpdate = function () {
    var line = window.scrollY + window.innerHeight * 0.4;
    var current = -1;
    spySections.forEach(function (sec, k) {
      if (sec && sec.offsetTop <= line) current = k;
    });
    spyLinks.forEach(function (a, k) {
      var on = k === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  if (spyLinks.length) {
    window.addEventListener('scroll', spyUpdate, { passive: true });
    window.addEventListener('resize', spyUpdate);
    spyUpdate();
  }

  // ---------- Harf harf yuvarlanan metin ----------
  $$('[data-roll]').forEach(function (el) {
    var text = el.textContent;
    var host = el.closest('a, button');
    if (host && !host.hasAttribute('aria-label')) host.setAttribute('aria-label', text.trim());
    var wrap = doc.createElement('span');
    wrap.className = 'roll';
    wrap.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < text.length; i++) {
      var s = doc.createElement('span');
      s.className = 'rl';
      s.style.setProperty('--i', i);
      s.textContent = text.charAt(i);
      wrap.appendChild(s);
    }
    el.textContent = '';
    el.appendChild(wrap);
    el.classList.add('roll-host');
  });

  // ---------- Satır maske ile başlık açılışı ----------
  // Görsel satır koordinatına (getBoundingClientRect) göre toleranslı böler; ResizeObserver ile genişlik değişimlerini yakalar.
  var splitEls = $$('[data-split]');

  function splitLines(el) {
    if (el._src === undefined) el._src = el.innerHTML;
    var box = el.getBoundingClientRect();
    if (box.width < 40) return;

    var tpl = doc.createElement('template');
    tpl.innerHTML = el._src;
    el.textContent = '';

    var words = [];
    var breaks = [];
    var add = function (text, cls) {
      text.split(/\s+/).forEach(function (w) {
        if (!w) return;
        var s = doc.createElement('span');
        s.className = cls;
        s.textContent = w;
        el.appendChild(s);
        el.appendChild(doc.createTextNode(' '));
        words.push(s);
      });
    };
    Array.prototype.forEach.call(tpl.content.childNodes, function (n) {
      if (n.nodeType === 3) add(n.textContent, 'sw');
      else if (n.nodeName === 'BR') breaks.push(words.length);
      else add(n.textContent, n.nodeName === 'EM' ? 'sw sw-em' : 'sw');
    });
    if (!words.length) return;

    var lines = [];
    var curTop = null;
    var cur = null;
    words.forEach(function (s, idx) {
      var r = s.getBoundingClientRect();
      var tol = Math.max(6, r.height * 0.45);
      if (curTop === null || Math.abs(r.top - curTop) > tol || breaks.indexOf(idx) !== -1) {
        curTop = r.top;
        cur = [];
        lines.push(cur);
      }
      cur.push(s);
    });

    el.textContent = '';
    lines.forEach(function (line, li) {
      var mask = doc.createElement('span');
      mask.className = 'lm';
      var ln = doc.createElement('span');
      ln.className = 'll';
      ln.style.setProperty('--i', li);
      line.forEach(function (s, wi) {
        ln.appendChild(s);
        if (wi < line.length - 1) ln.appendChild(doc.createTextNode(' '));
      });
      mask.appendChild(ln);
      el.appendChild(mask);
    });
    el._splitW = Math.round(el.getBoundingClientRect().width);
  }

  function safeSplit(el) {
    try {
      splitLines(el);
    } catch (e) {
      if (el._src !== undefined) el.innerHTML = el._src;
    }
  }

  splitEls.forEach(safeSplit);
  revealOnSee(splitEls, 'split-in', { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

  function resplitAll() {
    splitEls.forEach(safeSplit);
    revealOnSee(
      splitEls.filter(function (el) { return !el.classList.contains('split-in'); }),
      'split-in', { threshold: 0, rootMargin: '0px' }
    );
  }

  if ('ResizeObserver' in window && splitEls.length) {
    var splitRO = new ResizeObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        var w = Math.round(en.contentRect.width);
        if (w >= 40 && w !== el._splitW) safeSplit(el);
      });
    });
    splitEls.forEach(function (el) { splitRO.observe(el); });
  }

  var lastW = window.innerWidth;
  var splitTimer;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(splitTimer);
    splitTimer = setTimeout(resplitAll, 160);
  });
  if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) {
    doc.fonts.ready.then(function () { if (!still()) resplitAll(); });
  }

  // ---------- Blok açılışı ----------
  revealOnSee($$('[data-reveal]'), 'in', { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  var wm = $('#wordmark');
  if (wm) revealOnSee([wm], 'in', { threshold: 0.2 });

  // ---------- Hero: yazı makinesi ----------
  var typeLine = $('#typeLine');
  var typeText = $('#typeText');
  if (typeLine && typeText && !still()) {
    var phrases;
    try {
      phrases = JSON.parse(typeLine.getAttribute('data-phrases') || '[]');
    } catch (e) {
      phrases = [];
    }
    if (phrases.length > 1) {
      var pi = 0;
      var ci = phrases[0].length;
      var removing = false;
      var tick = function () {
        var p = phrases[pi];
        ci += removing ? -1 : 1;
        typeText.textContent = p.slice(0, ci);
        var wait = removing ? 24 : 52;
        if (!removing && ci >= p.length) {
          wait = 2600;
          removing = true;
        } else if (removing && ci <= 0) {
          removing = false;
          pi = (pi + 1) % phrases.length;
          wait = 420;
        }
        window.setTimeout(tick, wait);
      };
      window.setTimeout(tick, 3000);
    }
  }

  // ---------- Hero: kendi kendine oynayan IDE demosu ----------
  var demo = $('#demo');
  if (demo) {
    var steps = $$('.cl, .dm', demo).map(function (el) {
      return { el: el, at: parseFloat(el.getAttribute('data-at')) || 0, on: false };
    });
    var timeEl = $('#demoTime');
    var demoBtn = $('#demoToggle');

    if (still()) {
      steps.forEach(function (it) { it.el.classList.add('on'); });
    } else {
      var LOOP = 20;
      var playing = true;
      var inView = true;
      var t = 0;
      var last = 0;
      var raf = 0;

      var paint = function () {
        steps.forEach(function (it) {
          var on = it.at <= t;
          if (on !== it.on) {
            it.on = on;
            it.el.classList.toggle('on', on);
          }
        });
        if (timeEl) timeEl.textContent = '00:' + String(Math.min(LOOP, Math.floor(t))).padStart(2, '0');
      };
      var frame = function (now) {
        if (!last) last = now;
        t += (now - last) / 1000;
        last = now;
        if (t >= LOOP) t = 0;
        paint();
        raf = playing && inView && !doc.hidden ? requestAnimationFrame(frame) : 0;
      };
      var run = function () {
        if (!raf && playing && inView && !doc.hidden) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      };

      if (hasIO) {
        new IntersectionObserver(function (entries) {
          inView = entries[0].isIntersecting;
          run();
        }, { threshold: 0.1 }).observe(demo);
      }
      doc.addEventListener('visibilitychange', run);

      if (demoBtn) {
        demoBtn.addEventListener('click', function () {
          playing = !playing;
          demo.classList.toggle('paused', !playing);
          demoBtn.setAttribute('aria-pressed', String(!playing));
          demoBtn.setAttribute('aria-label', playing ? 'Demoyu duraklat' : 'Demoyu oynat');
          run();
        });
      }
      paint();
      run();
    }
  }

  // ---------- Hero: Sofia fareyi hafifçe izler ----------
  var sofia = $('.hero-stage .sofia-scene');
  if (sofia && window.matchMedia('(pointer: fine)').matches && !still()) {
    var tx = 0;
    var ty = 0;
    var cx = 0;
    var cy = 0;
    var praf = 0;
    var pframe = function () {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      sofia.style.setProperty('--mx', cx.toFixed(3));
      sofia.style.setProperty('--my', cy.toFixed(3));
      praf = Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(pframe) : 0;
    };
    window.addEventListener('mousemove', function (e) {
      var r = sofia.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      ty = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      if (!praf) praf = requestAnimationFrame(pframe);
    }, { passive: true });
  }

  // ---------- Ekosistem / Senaryolar: 3 araç + sekmeler + otomatik ilerleyen ekranlar ----------
  var scen = $('#scen');
  if (scen) {
    var trios = $$('.trio', scen);
    var tabs = $$('.scen-tab', scen);
    var panels = $$('.scen-panel', scen);
    var stages = $$('.scen-stage', scen);
    var dots = $$('.scen-dot', scen);
    var playBtn = $('#scenPlay');
    var auto = !still();
    var s = 0;
    var i = 0;
    var userPaused = false;
    var hover = false;

    var render = function () {
      trios.forEach(function (tBtn, k) {
        tBtn.classList.toggle('is-on', k === s);
        tBtn.setAttribute('aria-pressed', String(k === s));
      });
      tabs.forEach(function (b, k) {
        var on = k === s;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p, k) { p.classList.toggle('is-on', k === s); });
      stages.forEach(function (st, k) { st.classList.toggle('is-on', k === s); });
      $$('.slide', stages[s]).forEach(function (sl, k) { sl.classList.toggle('is-on', k === i); });
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === i);
        d.setAttribute('aria-current', k === i ? 'true' : 'false');
      });
    };
    var go = function (k) {
      i = (k + dots.length) % dots.length;
      render();
    };
    var setScenario = function (k) {
      s = k;
      i = 0;
      dots.forEach(function (d) { d.classList.remove('is-on'); }); // ilerleme çubuğu baştan başlasın
      void scen.offsetWidth;
      render();
    };
    var syncPaused = function () {
      var paused = userPaused || hover;
      scen.classList.toggle('is-paused', paused);
      if (playBtn) {
        playBtn.setAttribute('aria-pressed', String(!paused));
        playBtn.setAttribute('aria-label', paused ? 'Otomatik geçişi başlat' : 'Otomatik geçişi duraklat');
      }
    };

    dots.forEach(function (d) {
      d.addEventListener('animationend', function () {
        if (auto && d.classList.contains('is-on')) go(i + 1);
      });
      d.addEventListener('click', function () { go(dots.indexOf(d)); });
    });

    trios.forEach(function (tBtn, k) {
      tBtn.addEventListener('click', function () { setScenario(k); });
    });

    tabs.forEach(function (b, k) {
      b.addEventListener('click', function () { setScenario(k); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (k + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (k - 1 + tabs.length) % tabs.length;
        if (n !== null) {
          e.preventDefault();
          tabs[n].focus();
          setScenario(n);
        }
      });
    });

    scen.addEventListener('mouseenter', function () { hover = true; syncPaused(); });
    scen.addEventListener('mouseleave', function () { hover = false; syncPaused(); });
    scen.addEventListener('focusin', function () { hover = true; syncPaused(); });
    scen.addEventListener('focusout', function () { hover = false; syncPaused(); });
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        userPaused = !userPaused;
        syncPaused();
      });
    }
    syncPaused();
    render();
  }

  // ---------- Akış / Aşamalar: 4 duraklı kart carousel'i ----------
  var track = $('#stTrack');
  var stArrows = $('#stArrows');
  var stCount = $('#stCount');
  var prev = $('#stPrev');
  var next = $('#stNext');
  if (track && prev && next) {
    var totalCards = track.children.length;
    var step = function () {
      var card = track.firstElementChild;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 24;
      return (card ? card.getBoundingClientRect().width : track.clientWidth) + gap;
    };
    var behavior = function () { return still() ? 'auto' : 'smooth'; };
    var sync = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (stArrows) stArrows.classList.toggle('is-hidden', max <= 2);
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
      if (stCount && totalCards) {
        var s = step();
        var cur = Math.min(totalCards, Math.max(1, Math.round(track.scrollLeft / s) + 1));
        stCount.textContent = String(cur).padStart(2, '0') + ' / ' + String(totalCards).padStart(2, '0');
      }
    };
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: behavior() }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: behavior() }); });
    track.addEventListener('scroll', sync, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(sync).observe(track);
    if (hasIO) new IntersectionObserver(sync).observe(track);
    window.addEventListener('resize', sync);
    window.addEventListener('load', sync);
    sync();
    window.setTimeout(sync, 300);
  }

  // ---------- Yetenekler / Özellikler: liste + sahne ----------
  var feat = $('#feat');
  if (feat) {
    var fTabs = $$('.feat-item', feat);
    var fPanes = $$('.feat-pane', feat);
    var fAuto = !still();
    var fIdx = 0;

    var fRender = function () {
      fTabs.forEach(function (b, k) {
        var on = k === fIdx;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      fPanes.forEach(function (p, k) { p.classList.toggle('is-on', k === fIdx); });
    };
    var fGo = function (k) {
      fIdx = (k + fTabs.length) % fTabs.length;
      fRender();
    };

    fTabs.forEach(function (b, k) {
      b.addEventListener('click', function () { fGo(k); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (k + 1) % fTabs.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (k - 1 + fTabs.length) % fTabs.length;
        if (n !== null) {
          e.preventDefault();
          fTabs[n].focus();
          fGo(n);
        }
      });
      b.addEventListener('animationend', function (e) {
        if (fAuto && e.animationName === 'featFill' && fIdx === k) fGo(k + 1);
      });
    });

    var fPause = function (on) { feat.classList.toggle('is-paused', on); };
    feat.addEventListener('mouseenter', function () { fPause(true); });
    feat.addEventListener('mouseleave', function () { fPause(false); });
    feat.addEventListener('focusin', function () { fPause(true); });
    feat.addEventListener('focusout', function () { fPause(false); });
    fRender();
  }

  // ---------- İndir: kullanıcının sistemine göre işaretle ----------
  var ua = navigator.userAgent || '';
  var os = /Mac|iPhone|iPad|iPod/i.test(ua) ? 'mac' : /Win/i.test(ua) ? 'win' : '';
  if (os) {
    $$('.dl-card').forEach(function (c) {
      c.classList.toggle('is-os', c.getAttribute('data-os') === os);
    });
  }
  // ---------- Henüz yayınlanmayan bağlantılar ----------
  var notice = $('#durum');
  var noticeTimer = 0;
  $$('[data-notice]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      notice.textContent = link.getAttribute('data-notice');
      notice.classList.add('show');
      window.clearTimeout(noticeTimer);
      noticeTimer = window.setTimeout(function () { notice.classList.remove('show'); }, 3200);
    });
  });
})();
