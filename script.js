document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Reveal on scroll. A frame loop rather than IntersectionObserver: an observer can miss an element during a very
  // fast scroll, leaving it invisible. The loop stops once everything is revealed.
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    var pending = Array.prototype.slice.call(revealEls);

    var revealIfClose = function () {
      var vh = window.innerHeight;
      pending = pending.filter(function (el) {
        var elTop = el.getBoundingClientRect().top;
        if (elTop < vh - 40) {
          el.classList.add('in-view');
          return false;
        }
        return true;
      });
    };

    var tick = function () {
      if (!pending.length) return;
      revealIfClose();
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
    window.addEventListener('scroll', revealIfClose, { passive: true });
    window.addEventListener('resize', revealIfClose);
  }

  // Section nav on the Features page: highlight the section in view
  var subnav = document.querySelector('.subnav');
  if (subnav) {
    var links = Array.prototype.slice.call(subnav.querySelectorAll('a[href^="#"]'));
    var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var current = null;

    var spy = function () {
      var line = window.innerHeight * 0.35;
      var active = null;
      targets.forEach(function (t, i) {
        if (t && t.getBoundingClientRect().top <= line) active = i;
      });
      if (active === current) return;
      current = active;
      links.forEach(function (a, i) { a.classList.toggle('on', i === active); });
      if (active !== null) {
        var a = links[active];
        var box = subnav.querySelector('.wrap');
        if (box && (a.offsetLeft < box.scrollLeft || a.offsetLeft + a.offsetWidth > box.scrollLeft + box.clientWidth)) {
          box.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
        }
      }
    };

    spy();
    window.addEventListener('scroll', spy, { passive: true });
    window.addEventListener('resize', spy);
  }

  // Copy buttons (the connector address on the AI apps page). Hidden until script runs; the address stays
  // selectable text without it.
  document.querySelectorAll('.copy-btn[data-copy]').forEach(function (btn) {
    var source = document.querySelector(btn.getAttribute('data-copy'));
    if (!source || !navigator.clipboard) return;
    btn.hidden = false;
    var timer;
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(source.textContent.trim()).then(function () {
        btn.textContent = 'Copied';
        btn.classList.add('done');
        clearTimeout(timer);
        timer = setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 2000);
      }, function () {
        var range = document.createRange();
        range.selectNodeContents(source);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      });
    });
  });
});
