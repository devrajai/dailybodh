/* "What is stored on this device" - the privacy promise, made checkable.
 *
 * The site says nothing leaves your device. That is true, but the same data sits in
 * localStorage, and on a shared phone the next person can read it. This page lists
 * every key the site has written, how big it is, and lets you clear each one or all.
 *
 * It reads localStorage at runtime rather than from a hardcoded list, so a key added
 * later is still shown - the page cannot go stale.
 */
(function () {
  'use strict';

  var PREFIX = 'dailybodh.';

  var LABEL = {
    'dailybodh.lang': 'Language',
    'dailybodh.mulanklang': 'Numerology language',
    'dailybodh.rashilang': 'Horoscope language',
    'dailybodh.saved': 'Saved verses',
    'dailybodh.unanswered': 'Questions Sukhi could not answer'
  };

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function keys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) out.push(k);
      }
    } catch (e) {}
    return out.sort();
  }

  function sizeOf(v) {
    var s = String(v || '');
    return s.length > 1024 ? (s.length / 1024).toFixed(1) + ' KB' : s.length + ' B';
  }

  function render(host) {
    host = host || el('devicehost');
    if (!host) return;
    var ks = keys();
    var html = '<div class="card"><h3 style="margin-top:0">What is stored on this device</h3>' +
      '<p class="muted" style="margin:0 0 12px;font-size:12.5px">Everything this site keeps ' +
      'is in your browser\u2019s local storage. It never leaves the phone or computer. If you ' +
      'share this device, the next person who opens the site can see it - clear it here.</p>';

    if (!ks.length) {
      html += '<p class="muted">Nothing is stored yet. Nothing has been saved.</p>';
    } else {
      html += '<table style="width:100%;border-collapse:collapse;font-size:13px"><tbody>';
      ks.forEach(function (k) {
        var v = '';
        try { v = localStorage.getItem(k) || ''; } catch (e) {}
        html += '<tr>' +
          '<td style="padding:8px 6px;border-bottom:1px solid #eee">' +
            '<strong>' + esc(LABEL[k] || k.replace(PREFIX, '')) + '</strong><br>' +
            '<span style="font-size:11px;color:#999">' + esc(k) + '</span></td>' +
          '<td style="padding:8px 6px;border-bottom:1px solid #eee;text-align:right;' +
            'white-space:nowrap;color:#888;font-size:12px">' + sizeOf(v) + '</td>' +
          '<td style="padding:8px 6px;border-bottom:1px solid #eee;text-align:right">' +
            '<button type="button" data-clear="' + esc(k) + '" ' +
            'style="border:1px solid #ddd;background:#fff;border-radius:8px;padding:5px 10px;' +
            'font-size:12px;cursor:pointer;font-family:inherit">Clear</button></td>' +
          '</tr>';
      });
      html += '</tbody></table>' +
        '<button type="button" id="clearAll" style="margin-top:12px;border:0;background:#b91c1c;' +
        'color:#fff;border-radius:10px;padding:10px 16px;font-size:13.5px;cursor:pointer;' +
        'font-family:inherit">Clear everything</button>';
    }

    html += '<p style="margin:14px 0 0;font-size:11.5px;color:#888;padding:8px 10px;' +
      'background:#faf8fd;border-radius:8px">Clearing resets your saved profiles, verses and ' +
      'language choice. The site keeps working - it just asks again.</p></div>';

    host.innerHTML = html;

    host.querySelectorAll('[data-clear]').forEach(function (b) {
      b.onclick = function () {
        try { localStorage.removeItem(b.getAttribute('data-clear')); } catch (e) {}
        render(host);
      };
    });
    var all = el('clearAll');
    if (all) all.onclick = function () {
      keys().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      render(host);
    };
  }

  window.DeviceData = { render: render, keys: keys };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      var h = el('devicehost'); if (h) render(h);
    });
  } else { var h0 = el('devicehost'); if (h0) render(h0); }
})();
