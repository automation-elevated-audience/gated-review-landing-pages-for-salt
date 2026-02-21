/* ============================================================
   Salt HVAC – Gated Review App
   Reads window.PAGE_CONFIG set inline in each page's HTML.
   Drives a 5-state machine: stars → high-form | low-form
                                       → redirecting | thank-you
   ============================================================ */

(function () {
  'use strict';

  /* ---- Config guard ---- */
  if (!window.PAGE_CONFIG) {
    console.error('[SaltHVAC] window.PAGE_CONFIG is not defined. Check the inline <script> block in the HTML.');
    return;
  }

  var CONFIG = window.PAGE_CONFIG;
  // Expected shape:
  // {
  //   location:    "Austin, TX",
  //   locationKey: "austin",
  //   gbpUrl:      "https://share.google/...",
  //   webhookUrl:  "https://services.leadconnectorhq.com/..."
  // }

  /* ---- Runtime state ---- */
  var currentRating = 0;

  /* ---- DOM references ---- */
  var STATES = {
    stars:       getElementById('state-stars'),
    highForm:    getElementById('state-high-form'),
    lowForm:     getElementById('state-low-form'),
    redirecting: getElementById('state-redirecting'),
    thankYou:    getElementById('state-thank-you')
  };

  var STARS      = Array.from(document.querySelectorAll('.star'));
  var STAR_GROUP = document.querySelector('.star-group');

  var HIGH_FORM   = getElementById('form-high');
  var LOW_FORM    = getElementById('form-low');
  var HIGH_ERROR  = getElementById('high-form-error');
  var LOW_ERROR   = getElementById('low-form-error');
  var HIGH_SUBMIT = getElementById('high-submit');
  var LOW_SUBMIT  = getElementById('low-submit');
  var HIGH_BADGE  = getElementById('high-rating-badge');
  var LOW_BADGE   = getElementById('low-rating-badge');
  var PROGRESS    = document.querySelector('.progress-bar__fill');
  var FOOTER_YEAR = getElementById('footer-year');

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    if (FOOTER_YEAR) {
      FOOTER_YEAR.textContent = new Date().getFullYear();
    }
    bindStarEvents();
    bindFormEvents();
    // Ensure the stars state is the initial visible state
    transitionTo('stars', /* skipAnimation */ true);
  }

  /* ============================================================
     STATE MACHINE
     ============================================================ */
  function transitionTo(stateName, skipAnimation) {
    // Hide all states
    Object.keys(STATES).forEach(function (key) {
      var el = STATES[key];
      if (!el) return;
      el.classList.add('hidden');
      el.classList.remove('entering');
    });

    var target = STATES[stateName];
    if (!target) {
      console.error('[SaltHVAC] Unknown state: ' + stateName);
      return;
    }

    if (skipAnimation) {
      target.classList.remove('hidden');
      return;
    }

    // Remove hidden, then on next two frames add entering so CSS animation fires
    target.classList.remove('hidden');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        target.classList.add('entering');
      });
    });
  }

  /* ============================================================
     STAR INTERACTION
     ============================================================ */
  function bindStarEvents() {
    if (!STAR_GROUP || !STARS.length) return;

    /* Hover: fill stars 1..hovered when no selection has been made yet */
    STARS.forEach(function (star, index) {
      star.addEventListener('mouseenter', function () {
        if (STAR_GROUP.classList.contains('selected')) return;
        STARS.forEach(function (s, i) {
          s.classList.toggle('active', i <= index);
        });
      });
    });

    /* Mouse leave: clear hover fill if nothing selected */
    STAR_GROUP.addEventListener('mouseleave', function () {
      if (STAR_GROUP.classList.contains('selected')) return;
      STARS.forEach(function (s) {
        s.classList.remove('active');
      });
    });

    /* Touch: replicate hover fill on touchstart for mobile */
    STARS.forEach(function (star, index) {
      star.addEventListener('touchstart', function () {
        if (STAR_GROUP.classList.contains('selected')) return;
        STARS.forEach(function (s, i) {
          s.classList.toggle('active', i <= index);
        });
      }, { passive: true });
    });

    /* Click / tap: lock the rating and transition */
    STARS.forEach(function (star) {
      star.addEventListener('click', function () {
        var rating = parseInt(star.getAttribute('data-value'), 10);
        if (!rating || STAR_GROUP.classList.contains('selected')) return;
        selectRating(rating, star);
      });
    });
  }

  function selectRating(rating, clickedStar) {
    currentRating = rating;

    // Lock hover behavior
    STAR_GROUP.classList.add('selected');

    // Fill stars 1..rating
    STARS.forEach(function (s, i) {
      s.classList.toggle('active', i < rating);
    });

    // Pop animation on the clicked star
    clickedStar.classList.add('popping');
    clickedStar.addEventListener('animationend', function () {
      clickedStar.classList.remove('popping');
    }, { once: true });

    // Brief pause so user sees the selected stars, then transition
    setTimeout(function () {
      if (rating >= 4) {
        setBadge(HIGH_BADGE, rating);
        transitionTo('highForm');
      } else {
        setBadge(LOW_BADGE, rating);
        transitionTo('lowForm');
      }
    }, 420);
  }

  function setBadge(badgeEl, rating) {
    if (!badgeEl) return;
    var filled = '\u2605'.repeat(rating);
    var empty  = '\u2606'.repeat(5 - rating);
    badgeEl.textContent = rating + '/5  ' + filled + empty;
  }

  /* ============================================================
     FORM EVENTS
     ============================================================ */
  function bindFormEvents() {
    if (HIGH_FORM) {
      HIGH_FORM.addEventListener('submit', handleHighFormSubmit);
      // Clear invalid styling when user edits a field
      addInputListeners(HIGH_FORM, HIGH_ERROR);
    }
    if (LOW_FORM) {
      LOW_FORM.addEventListener('submit', handleLowFormSubmit);
      addInputListeners(LOW_FORM, LOW_ERROR);
    }
  }

  function addInputListeners(form, errorEl) {
    var inputs = Array.from(form.querySelectorAll('input, textarea'));
    inputs.forEach(function (input) {
      input.addEventListener('input', function () {
        input.classList.remove('invalid');
        clearError(errorEl);
      });
    });
  }

  /* ============================================================
     HIGH FORM HANDLER (4–5 stars → GBP redirect)
     ============================================================ */
  function handleHighFormSubmit(e) {
    e.preventDefault();
    clearError(HIGH_ERROR);

    var name  = trim(field(HIGH_FORM, 'name'));
    var phone = trim(field(HIGH_FORM, 'phone'));

    if (!validatePresence({ name: name, phone: phone }, HIGH_FORM, HIGH_ERROR)) return;

    setSubmitting(HIGH_SUBMIT, true);

    var payload = {
      type:     'review',
      rating:   currentRating,
      location: CONFIG.location,
      name:     name,
      phone:    phone,
      email:    '',
      comments: ''
    };

    postToWebhook(payload).then(function (ok) {
      setSubmitting(HIGH_SUBMIT, false);
      if (!ok) {
        showError(HIGH_ERROR, 'Something went wrong. Please try again or call us directly.');
        return;
      }
      setRedirectNudge(currentRating);
      transitionTo('redirecting');
      startRedirectCountdown(CONFIG.gbpUrl, 3000);
    });
  }

  /* ============================================================
     LOW FORM HANDLER (1–3 stars → internal feedback)
     ============================================================ */
  function handleLowFormSubmit(e) {
    e.preventDefault();
    clearError(LOW_ERROR);

    var name     = trim(field(LOW_FORM, 'name'));
    var phone    = trim(field(LOW_FORM, 'phone'));
    var comments = trim(field(LOW_FORM, 'comments'));

    if (!validatePresence({ comments: comments, name: name, phone: phone }, LOW_FORM, LOW_ERROR)) return;

    setSubmitting(LOW_SUBMIT, true);

    var payload = {
      type:     'feedback',
      rating:   currentRating,
      location: CONFIG.location,
      name:     name,
      phone:    phone,
      email:    '',
      comments: comments
    };

    postToWebhook(payload).then(function (ok) {
      setSubmitting(LOW_SUBMIT, false);
      if (!ok) {
        showError(LOW_ERROR, 'Something went wrong. Please try again or call us directly.');
        return;
      }
      transitionTo('thankYou');
    });
  }

  /* ============================================================
     WEBHOOK POST
     ============================================================ */
  function postToWebhook(payload) {
    return fetch(CONFIG.webhookUrl, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload)
    }).then(function (response) {
      return response.ok;
    }).catch(function (err) {
      console.error('[SaltHVAC] Webhook POST failed:', err);
      return false;
    });
  }

  /* ============================================================
     REDIRECT NUDGE — reminds customer to match their chosen rating on Google
     ============================================================ */
  function setRedirectNudge(rating) {
    var el = getElementById('redirect-stars');
    if (!el) return;
    var filled = '\u2605'.repeat(rating);
    var empty  = '\u2606'.repeat(5 - rating);
    el.innerHTML =
      '<span class="nudge-stars">' + filled + empty + '</span>' +
      '<span class="nudge-text">You rated us <strong>' + rating + ' star' + (rating !== 1 ? 's' : '') + '</strong> &mdash; please select the same rating on Google!</span>';
  }

  /* ============================================================
     REDIRECT COUNTDOWN
     ============================================================ */
  function startRedirectCountdown(url, delayMs) {
    if (PROGRESS) {
      // Set transition duration to match delay, then trigger fill
      PROGRESS.style.transition = 'width ' + (delayMs / 1000) + 's linear';
      setTimeout(function () {
        PROGRESS.style.width = '100%';
      }, 50);
    }

    setTimeout(function () {
      window.location.href = url;
    }, delayMs);
  }

  /* ============================================================
     VALIDATION HELPERS
     ============================================================ */
  function validatePresence(fields, formEl, errorEl) {
    var missing = Object.keys(fields).filter(function (key) {
      return !fields[key];
    });

    if (missing.length > 0) {
      missing.forEach(function (key) {
        var el = fieldEl(formEl, key);
        if (el) el.classList.add('invalid');
      });
      showError(errorEl, 'Please fill in all required fields.');
      return false;
    }

    // Clear any leftover invalid styles
    Object.keys(fields).forEach(function (key) {
      var el = fieldEl(formEl, key);
      if (el) el.classList.remove('invalid');
    });

    return true;
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ============================================================
     UI HELPERS
     ============================================================ */
  function setSubmitting(btn, isSubmitting) {
    if (!btn) return;
    btn.disabled = isSubmitting;
    var label   = btn.querySelector('.btn__label');
    var spinner = btn.querySelector('.btn__spinner');
    if (label)   label.classList.toggle('hidden', isSubmitting);
    if (spinner) spinner.classList.toggle('hidden', !isSubmitting);
  }

  function showError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
  }

  function clearError(el) {
    if (!el) return;
    el.textContent = '';
    el.classList.add('hidden');
  }

  /* ============================================================
     TINY UTILITIES
     ============================================================ */
  function getElementById(id) {
    return document.getElementById(id);
  }

  function field(formEl, name) {
    var el = fieldEl(formEl, name);
    return el ? el.value : '';
  }

  function fieldEl(formEl, name) {
    return formEl.querySelector('[name="' + name + '"]');
  }

  function trim(str) {
    return (str || '').trim();
  }

  /* ============================================================
     BOOT
     ============================================================ */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
