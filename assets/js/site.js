/* Crown Plaza Events Centre — site behaviour
   Vanilla JS, no dependencies. Everything degrades without it:
   the page reads fine with JS off; only the date checker needs it. */

(function () {
  'use strict';

  var doc = document;

  /* ------------------------------------------------------------------
     Header: shadow once the page moves under it
     ------------------------------------------------------------------ */
  var header = doc.getElementById('site-header');
  var lastState = false;

  function onScrollHeader() {
    var scrolled = window.scrollY > 8;
    if (scrolled !== lastState && header) {
      header.classList.toggle('is-scrolled', scrolled);
      lastState = scrolled;
    }
  }

  /* ------------------------------------------------------------------
     Floating WhatsApp: stays out of the way over the hero
     ------------------------------------------------------------------ */
  var waFloat = doc.querySelector('.wa-float');

  function onScrollFloat() {
    if (!waFloat) return;
    waFloat.classList.toggle('is-hidden', window.scrollY < 240);
  }

  /* ------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------ */
  var toggle = doc.getElementById('menu-toggle');
  var menu = doc.getElementById('site-menu');
  var menuOpen = false;

  function setMenu(open) {
    if (!toggle || !menu) return;
    menuOpen = open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
    doc.body.classList.toggle('is-locked', open);

    if (open) {
      var first = menu.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!menuOpen);
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuOpen) setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && menuOpen) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------ */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    reveals.forEach(function (el) {
      el.classList.add('is-in');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     Scroll spy for the primary nav
     ------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.site-nav a[href^="#"]'));
  var navTargets = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = id ? doc.getElementById(id) : null;
      return section ? { link: link, section: section } : null;
    })
    .filter(Boolean);

  var contactSection = doc.getElementById('contact');

  function onScrollSpy() {
    if (!navTargets.length) return;
    var line = window.scrollY + (header ? header.offsetHeight : 0) + 48;
    var active = null;

    if (contactSection) {
      var contactTop = contactSection.getBoundingClientRect().top + window.scrollY;
      if (contactTop <= line) {
        navTargets.forEach(function (item) {
          item.link.removeAttribute('aria-current');
        });
        return;
      }
    }

    navTargets.forEach(function (item) {
      var top = item.section.getBoundingClientRect().top + window.scrollY;
      if (top <= line) active = item;
    });

    navTargets.forEach(function (item) {
      if (item === active) {
        item.link.setAttribute('aria-current', 'true');
      } else {
        item.link.removeAttribute('aria-current');
      }
    });
  }

  /* ------------------------------------------------------------------
     Availability checker
     ------------------------------------------------------------------ */
  var form = doc.getElementById('availability-form');

  if (form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll('.planner__step'));
    var legends = steps.map(function (step) {
      return step.querySelector('legend');
    });
    var countEl = doc.getElementById('planner-count');
    var statusEl = doc.getElementById('planner-status');
    var track = doc.querySelector('.planner__track');
    var segments = track ? Array.prototype.slice.call(track.querySelectorAll('i')) : [];
    var dateInput = doc.getElementById('event-date');
    var dateError = doc.getElementById('date-error');
    var guestSelect = doc.getElementById('guest-count');
    var guestError = doc.getElementById('guests-error');
    var nameInput = doc.getElementById('sender-name');
    var phone = doc.body.getAttribute('data-whatsapp') || '2347088223918';
    var current = 1;

    function todayISO() {
      var now = new Date();
      var local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
      return local.toISOString().slice(0, 10);
    }

    if (dateInput) {
      dateInput.min = todayISO();
    }

    function showStep(index, moveFocus) {
      var shouldFocus = moveFocus !== false;
      current = Math.min(Math.max(index, 1), steps.length);

      steps.forEach(function (step, i) {
        step.hidden = i + 1 !== current;
      });

      if (countEl) countEl.textContent = 'Step ' + current + ' of ' + steps.length;

      segments.forEach(function (segment, i) {
        segment.classList.toggle('is-done', i < current);
      });

      if (shouldFocus && statusEl) {
        statusEl.textContent = 'Step ' + current + ' of ' + steps.length;
      }

      var legend = legends[current - 1];
      if (shouldFocus && legend) legend.focus({ preventScroll: true });

      if (current === steps.length) updateSummary();

      var panel = doc.getElementById('planner');
      if (panel) {
        var rect = panel.getBoundingClientRect();
        if (rect.top < 0) {
          panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    }

    function eventValue() {
      var checked = form.querySelector('input[name="event"]:checked');
      return checked ? checked.value : 'Event';
    }

    function formatDate(value) {
      if (!value) return '';
      var parts = value.split('-');
      var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (isNaN(date.getTime())) return value;
      try {
        return date.toLocaleDateString('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
      } catch (err) {
        return value;
      }
    }

    function updateSummary() {
      var map = {
        event: eventValue(),
        date: formatDate(dateInput ? dateInput.value : ''),
        guests: guestSelect ? guestSelect.value : ''
      };

      Object.keys(map).forEach(function (key) {
        var target = form.querySelector('[data-summary="' + key + '"]');
        if (target) target.textContent = map[key] || '—';
      });
    }

    function validateStep(index) {
      if (index === 2) {
        var value = dateInput ? dateInput.value : '';
        var valid = Boolean(value) && value >= todayISO();
        if (dateError) dateError.hidden = valid;
        if (dateInput) {
          dateInput.setAttribute('aria-invalid', valid ? 'false' : 'true');
          if (!valid) dateInput.focus();
        }
        return valid;
      }

      if (index === 3) {
        var picked = guestSelect ? guestSelect.value : '';
        var ok = Boolean(picked);
        if (guestError) guestError.hidden = ok;
        if (guestSelect) {
          guestSelect.setAttribute('aria-invalid', ok ? 'false' : 'true');
          if (!ok) guestSelect.focus();
        }
        return ok;
      }

      return true;
    }

    form.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action]');
      if (!button) return;
      var action = button.getAttribute('data-action');

      if (action === 'next' && validateStep(current)) {
        showStep(current + 1);
      } else if (action === 'back') {
        showStep(current - 1);
      }
    });

    if (dateInput) {
      dateInput.addEventListener('change', function () {
        if (dateInput.value && dateError) dateError.hidden = true;
      });
    }

    if (guestSelect) {
      guestSelect.addEventListener('change', function () {
        if (guestSelect.value && guestError) guestError.hidden = true;
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      /* Pressing Enter mid-way should move forward, not send */
      if (current < steps.length) {
        if (validateStep(current)) showStep(current + 1);
        return;
      }

      if (!validateStep(2)) {
        showStep(2);
        return;
      }

      if (!validateStep(3)) {
        showStep(3);
        return;
      }

      var lines = [
        'Hello Crown Plaza, I would like to enquire about a booking.',
        '',
        'Event: ' + eventValue(),
        'Date: ' + formatDate(dateInput.value),
        'Guests: ' + guestSelect.value
      ];

      var name = nameInput && nameInput.value.trim();
      if (name) lines.push('Name: ' + name);

      lines.push('', 'Please confirm availability and a price for the hall.');

      var url = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
      var opened = window.open(url, '_blank', 'noopener');

      if (!opened) {
        window.location.href = url;
      }
    });

    showStep(1, false);
  }

  /* ------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------ */
  var year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------
     Wire up scroll handlers
     ------------------------------------------------------------------ */
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScrollHeader();
      onScrollSpy();
      onScrollFloat();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
