(function () {
  var ROUTES = ['home', 'services', 'contact'];
  var TITLES = { home: 'Kora Creative Studio', services: 'Services · Kora Creative Studio', contact: 'Contact · Kora Creative Studio' };
  var pendingService = null;

  function $(id) { return document.getElementById(id); }

  var current = null;
  var timer = null;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function show() {
    var h = (location.hash || '').replace('#', '');
    if (ROUTES.indexOf(h) === -1) h = 'home';
    if (h === current) {
      if (h === 'contact' && pendingService) { $('service').value = pendingService; pendingService = null; }
      return;
    }
    var first = current === null;
    var prev = current ? $('view-' + current) : null;
    current = h;
    document.querySelectorAll('nav.main a').forEach(function (a) {
      if (a.getAttribute('data-route') === h) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    try { document.title = TITLES[h]; } catch (e) {}

    function swap() {
      timer = null;
      ROUTES.forEach(function (r) {
        var v = $('view-' + r);
        v.classList.remove('leaving');
        v.classList.remove('enter');
        v.hidden = (r !== h);
      });
      if (h === 'contact' && pendingService) { $('service').value = pendingService; pendingService = null; }
      window.scrollTo(0, 0);
      var next = $('view-' + h);
      void next.offsetWidth;
      next.classList.add('enter');
      if (!first) { try { next.focus({ preventScroll: true }); } catch (e) {} }
    }

    if (timer) { clearTimeout(timer); timer = null; }
    if (prev && !reduce) {
      prev.classList.add('leaving');
      timer = setTimeout(swap, 160);
    } else {
      swap();
    }
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[data-pick], a[data-go-service]') : null;
    if (a && a.getAttribute('data-pick')) pendingService = a.getAttribute('data-pick');
  });

  window.addEventListener('hashchange', show);
  show();
  $('yr').textContent = new Date().getFullYear();

  /* contact form */
  var form = $('brief');
  var resultBox = $('result');

  function setErr(field, msg) {
    $('f-' + field).classList.toggle('bad', !!msg);
    $('e-' + field).textContent = msg || '';
  }

  function validate() {
    var bad = [];
    var name = $('name').value.trim();
    var email = $('email').value.trim();
    var details = $('details').value.trim();
    setErr('name', name ? '' : 'Enter your name.');
    if (!name) bad.push('name');
    var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    setErr('email', okEmail ? '' : 'Enter a valid email address, like name@example.com.');
    if (!okEmail) bad.push('email');
    var okDetails = details.length >= 10;
    setErr('details', okDetails ? '' : 'Tell us a little more about the project (at least 10 characters).');
    if (!okDetails) bad.push('details');
    return bad;
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var bad = validate();
    if (bad.length) { $(bad[0]).focus(); return; }
    var company = $('company').value.trim();
    var lines = [
      'New project brief for Kora Creative Studio',
      '',
      'Name: ' + $('name').value.trim(),
      'Email: ' + $('email').value.trim()
    ];
    if (company) lines.push('Brand/company: ' + company);
    lines.push('Needs: ' + $('service').value);
    lines.push('Timing: ' + $('timeline').value);
    lines.push('', 'About the project:', $('details').value.trim());
    $('out').value = lines.join('\n');
    $('copy-status').textContent = '';
    resultBox.hidden = false;
    resultBox.focus();
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  ['name', 'email', 'details'].forEach(function (id) {
    $(id).addEventListener('input', function () { setErr(id, ''); });
  });

  $('edit').addEventListener('click', function () {
    resultBox.hidden = true;
    $('name').focus();
  });

  $('copy').addEventListener('click', function () {
    var text = $('out').value;
    var status = $('copy-status');
    function fallback() {
      var box = $('out');
      box.focus(); box.select();
      status.textContent = 'Press Ctrl+C (or Cmd+C) to copy the selected text.';
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          status.textContent = 'Copied.';
        }, fallback);
      } else { fallback(); }
    } catch (e) { fallback(); }
  });
})();
