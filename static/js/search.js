(function () {
  'use strict';

  var container = document.getElementById('docsearch');
  if (!container) return;

  var indexUrl = container.getAttribute('data-index');
  var pages = null;
  var loading = false;
  var activeIndex = -1;

  container.innerHTML =
    '<input type="search" class="local-search-input" placeholder="Search docs" aria-label="Search docs" autocomplete="off">' +
    '<div class="local-search-results" hidden></div>';

  var input = container.querySelector('input');
  var results = container.querySelector('.local-search-results');

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function load(cb) {
    if (pages) return cb();
    if (loading) return;
    loading = true;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', indexUrl);
    xhr.onload = function () {
      try {
        pages = JSON.parse(xhr.responseText).map(function (p) {
          p.lTitle = p.title.toLowerCase();
          p.lContent = p.content.toLowerCase();
          return p;
        });
      } catch (e) {
        pages = [];
      }
      loading = false;
      cb();
    };
    xhr.onerror = function () { loading = false; };
    xhr.send();
  }

  function score(page, terms) {
    var total = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      var inTitle = page.lTitle.indexOf(t) !== -1;
      var inContent = page.lContent.indexOf(t) !== -1;
      if (!inTitle && !inContent) return 0;
      total += (inTitle ? 10 : 0) + (inContent ? 1 : 0);
      if (page.lTitle === t) total += 20;
    }
    return total;
  }

  function snippet(page, terms) {
    var idx = -1;
    for (var i = 0; i < terms.length && idx === -1; i++) {
      idx = page.lContent.indexOf(terms[i]);
    }
    if (idx === -1) return '';
    var start = Math.max(0, idx - 40);
    var text = page.content.substr(start, 120).replace(/\s+/g, ' ');
    return (start > 0 ? '…' : '') + text + '…';
  }

  function highlight(text, terms) {
    var html = escapeHtml(text);
    terms.forEach(function (t) {
      html = html.replace(new RegExp('(' + escapeRegExp(escapeHtml(t)) + ')', 'gi'), '<mark>$1</mark>');
    });
    return html;
  }

  function render() {
    var query = input.value.trim().toLowerCase();
    activeIndex = -1;
    if (!query || !pages) {
      results.hidden = true;
      results.innerHTML = '';
      return;
    }
    var terms = query.split(/\s+/);
    var hits = pages
      .map(function (p) { return { page: p, score: score(p, terms) }; })
      .filter(function (h) { return h.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 10);

    if (!hits.length) {
      results.innerHTML = '<div class="local-search-empty">No results for “' + escapeHtml(input.value.trim()) + '”</div>';
    } else {
      results.innerHTML = hits.map(function (h) {
        var p = h.page;
        return '<a class="local-search-hit" href="' + escapeHtml(p.url) + '">' +
          '<span class="local-search-title">' + highlight(p.title, terms) + '</span>' +
          (p.section ? '<span class="local-search-section">' + escapeHtml(p.section) + '</span>' : '') +
          '<span class="local-search-snippet">' + highlight(snippet(p, terms), terms) + '</span>' +
          '</a>';
      }).join('');
    }
    results.hidden = false;
  }

  function setActive(i) {
    var items = results.querySelectorAll('.local-search-hit');
    if (!items.length) return;
    activeIndex = (i + items.length) % items.length;
    for (var k = 0; k < items.length; k++) {
      items[k].classList.toggle('active', k === activeIndex);
    }
    items[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  input.addEventListener('focus', function () { load(render); });
  input.addEventListener('input', function () { load(render); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIndex + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIndex - 1); }
    else if (e.key === 'Enter') {
      var items = results.querySelectorAll('.local-search-hit');
      var target = items[activeIndex >= 0 ? activeIndex : 0];
      if (target) window.location.href = target.getAttribute('href');
    } else if (e.key === 'Escape') {
      results.hidden = true;
      input.blur();
    }
  });

  document.addEventListener('click', function (e) {
    if (!container.contains(e.target)) results.hidden = true;
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === '/' && tag !== 'input' && tag !== 'textarea') {
      e.preventDefault();
      input.focus();
    }
  });
})();
