/* Renders the page from config.json. Edit config.json to change anything on the page. */
(function () {
  'use strict';
  var app = document.getElementById('app');

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') n.textContent = v;
      else if (k === 'cls') n.className = v;
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function svg(markup) { var t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content.firstChild; }
  // only files from this site or https links are used
  function safe(u) { return typeof u === 'string' && (/^media\/[\w.\-]+$/.test(u) || /^https:\/\//.test(u)) ? u : null; }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }

  var ICONS = {
    instagram: '<svg viewBox="0 0 24 24"><path d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM21.9 7a5.4 5.4 0 0 0-1.5-3.9A5.4 5.4 0 0 0 16.6 1.6C15 1.5 9 1.5 7.4 1.6A5.4 5.4 0 0 0 3.5 3.1 5.4 5.4 0 0 0 2 7c-.1 1.6-.1 7.6 0 9.2a5.4 5.4 0 0 0 1.5 3.9 5.4 5.4 0 0 0 3.9 1.5c1.6.1 7.6.1 9.2 0a5.4 5.4 0 0 0 3.9-1.5 5.4 5.4 0 0 0 1.5-3.9c.1-1.6.1-7.6-.1-9.2z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.1-2.8V9.1a6.2 6.2 0 1 0 5.4 6.1V8.6a7.7 7.7 0 0 0 4.5 1.4V6.8A4.5 4.5 0 0 1 16.6 2z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M17.8 2.3h3.3l-7.2 8.2 8.5 11.2h-6.6l-5.2-6.8-6 6.8H1.3l7.7-8.8L.9 2.3h6.8l4.7 6.2zm-1.2 17.4h1.8L6.6 4.2H4.6z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.5c-4 0-4.9 3-4.9 4.9v2.1H6.8v4h2.3v10h4.9v-10h3.3l.4-4z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v12H3zm6.5 0h3.8v1.7h.1a4.2 4.2 0 0 1 3.8-2c4 0 4.8 2.6 4.8 6.1v6.2h-4v-5.5c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.6h-4z"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path d="M12 1.3a10.7 10.7 0 0 0-3.4 20.9c.5.1.7-.2.7-.5v-1.9c-3 .6-3.6-1.4-3.6-1.4a2.8 2.8 0 0 0-1.2-1.6c-1-.7.1-.6.1-.6a2.2 2.2 0 0 1 1.6 1.1 2.3 2.3 0 0 0 3.1.9 2.3 2.3 0 0 1 .7-1.4c-2.4-.3-4.9-1.2-4.9-5.3a4.1 4.1 0 0 1 1.1-2.9 3.8 3.8 0 0 1 .1-2.8s.9-.3 2.9 1.1a10 10 0 0 1 5.3 0c2-1.4 2.9-1.1 2.9-1.1a3.8 3.8 0 0 1 .1 2.8 4.1 4.1 0 0 1 1.1 2.9c0 4.1-2.5 5-4.9 5.3a2.6 2.6 0 0 1 .7 2v2.9c0 .3.2.6.7.5A10.7 10.7 0 0 0 12 1.3z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24"><path d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.4A9.9 9.9 0 1 0 12 2zm5.8 14.1c-.2.7-1.4 1.3-2 1.4a4 4 0 0 1-1.8-.1 16 16 0 0 1-1.7-.6 13 13 0 0 1-5-4.4 5.6 5.6 0 0 1-1.2-3 3.2 3.2 0 0 1 1-2.4 1 1 0 0 1 .8-.4h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6a8.6 8.6 0 0 0 1.6 2 7.9 7.9 0 0 0 2.3 1.4c.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3a2.4 2.4 0 0 1-.2 1.3z"/></svg>'
  };

  function render(c) {
    app.textContent = '';
    document.getElementById('navName').textContent = c.navName || c.lastName || '';
    var wa = digits(c.whatsapp) ? 'https://wa.me/' + digits(c.whatsapp) + '?text=' + encodeURIComponent(c.whatsappText || '') : null;

    /* hero */
    var facts = el('div', {cls: 'facts'}, [
      fact('🪪', c.stateCode, 'NYSC state code'),
      fact('📍', c.state, 'Place of service'),
      fact('🎓', 'Passed out', c.popDate)
    ]);
    var hero = el('header', {cls: 'hero', id: 'home'}, [el('div', {cls: 'container hero-grid'}, [
      el('div', {cls: 'hero-text'}, [
        el('span', {cls: 'chip-top', text: '✓ ' + c.batch}),
        el('h1', null, [el('span', {text: c.firstNames}), el('span', {cls: 'g', text: c.lastName})]),
        el('p', {cls: 'tagline', text: c.tagline}),
        svg('<svg class="swoosh" width="150" height="12" viewBox="0 0 150 12"><path d="M3 9 C 40 2, 100 2, 147 6" stroke="#3fb950" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'),
        facts,
        el('a', {cls: 'cta', href: '#congratulate'}, [el('span', {text: '🎉 Congratulate me'}), el('span', {cls: 'arr', 'aria-hidden': 'true', text: '→'})])
      ]),
      el('div', {cls: 'hero-art'}, [
        svg('<svg viewBox="0 0 600 500" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2ea043"/><stop offset="1" stop-color="#0f5132"/></linearGradient></defs><path d="M600 40 C 470 120, 520 300, 330 360 C 200 400, 90 420, 0 500 L600 500 Z" fill="url(#sw)" opacity=".9"/><path d="M600 120 C 520 200, 540 330, 380 400 C 280 440, 160 460, 60 500 L600 500 Z" fill="#0a3a22" opacity=".85"/><path d="M600 10 C 500 90, 470 250, 300 330" stroke="#7ee787" stroke-width="5" fill="none" opacity=".55"/></svg>'),
        safe(c.heroImage) ? el('img', {src: safe(c.heroImage), alt: c.firstNames + ' ' + c.lastName + ' in NYSC uniform', fetchpriority: 'high'}) : null
      ])
    ])]);
    app.appendChild(hero);

    var wrap = el('div', {cls: 'container'});
    app.appendChild(wrap);

    /* status + about */
    var fill = el('div', {cls: 'fill'});
    wrap.appendChild(el('section', {id: 'about'}, [el('div', {cls: 'row2'}, [
      el('div', {cls: 'card status rv'}, [
        el('div', {cls: 'st-head'}, [el('span', {cls: 'dot'}), 'NYSC Status']),
        el('h3', {text: 'Passed out ✓'}),
        el('div', {cls: 'sub', text: c.batch.replace('NYSC ', '') + '  •  ' + c.state}),
        el('div', {cls: 'bar'}, [el('div', {cls: 'track'}, [fill]), el('b', {text: '100%'})]),
        el('div', {cls: 'st-date'}, ['📅 ', 'Passing Out Parade: ' + c.popDate])
      ]),
      el('div', {cls: 'card about rv'}, [
        el('h2', null, [el('span', {cls: 'ic', text: '👤'}), 'About me']),
        el('p', {text: c.about}),
        el('div', {cls: 'tags'}, (c.tags || []).map(function (t) { return el('span', {cls: 'tag', text: t}); }))
      ])
    ])]));
    setTimeout(function () { fill.style.width = '100%'; }, 400);

    /* CorperHQ */
    if (c.corperhq) {
      wrap.appendChild(el('section', null, [el('div', {cls: 'card chq rv'}, [
        safe(c.corperhq.image) ? el('img', {src: safe(c.corperhq.image), alt: 'The CorperHQ website', loading: 'lazy'}) : null,
        el('div', {cls: 'in'}, [
          el('span', {cls: 'k', text: 'build: shipped during service'}),
          el('h3', {text: 'I built CorperHQ 🛠️'}),
          el('p', {text: c.corperhq.text}),
          safe(c.corperhq.url) ? el('a', {cls: 'btn primary', href: safe(c.corperhq.url), target: '_blank', rel: 'noopener', text: 'Visit corperhq.com ↗'}) : null
        ])
      ])]));
    }

    /* service log */
    if (c.log && c.log.length) {
      wrap.appendChild(el('section', null, [el('div', {cls: 'card rv'}, [
        el('h2', null, [el('span', {cls: 'ic', text: '⌘'}), 'Service log']),
        el('ul', {cls: 'log'}, c.log.map(function (l, i) {
          return el('li', null, [el('span', {cls: 'h', text: l[0] + ' '}), el('span', {cls: 't', text: l[1] + ': '}), el('span', {cls: i === c.log.length - 1 ? 'ok' : '', text: l[2]})]);
        }))
      ])]));
    }

    /* moments */
    var photos = (c.photos || []).filter(safe);
    var videos = (c.videos || []).filter(function (v) { return safe(v.src); });
    var pGrid = el('div', {cls: 'photos'});
    var vGrid = el('div', {cls: 'videos'});
    var all = false;
    function drawMedia() {
      pGrid.textContent = ''; vGrid.textContent = '';
      pGrid.className = 'photos' + (all ? ' all' : '');
      vGrid.className = 'videos' + (all ? ' all' : '');
      (all ? photos : photos.slice(0, 6)).forEach(function (p, i) {
        pGrid.appendChild(el('button', {type: 'button', 'aria-label': 'Open photo ' + (i + 1), onclick: function () { openLb(p); }}, [el('img', {src: p, alt: 'Photo ' + (i + 1), loading: 'lazy'})]));
      });
      (all ? videos : videos.slice(0, 1)).forEach(function (v) {
        vGrid.appendChild(el('div', null, [el('video', {src: v.src, poster: safe(v.poster), controls: '', playsinline: '', preload: 'metadata'}), v.caption ? el('div', {cls: 'vcap', text: v.caption}) : null]));
      });
      toggle.textContent = all ? 'Show less ↑' : 'View all ' + (photos.length + videos.length) + ' →';
    }
    var toggle = el('button', {cls: 'viewall', type: 'button', onclick: function () { all = !all; drawMedia(); if (!all) document.getElementById('moments').scrollIntoView(); }});
    wrap.appendChild(el('section', {id: 'moments'}, [el('div', {cls: 'card rv'}, [
      el('div', {cls: 'media-head'}, [el('h2', {style: 'margin:0'}, [el('span', {cls: 'ic', text: '🖼️'}), 'Moments']), toggle]),
      el('div', {cls: 'media-grid'}, [
        el('div', null, [el('div', {cls: 'subhead', text: 'Photos'}), pGrid]),
        el('div', null, [el('div', {cls: 'subhead', text: 'Videos'}), vGrid])
      ])
    ])]));
    drawMedia();

    /* congratulate + wall */
    var btns = el('div', {cls: 'cbtns'});
    if (wa) btns.appendChild(el('a', {cls: 'btn primary', href: wa, target: '_blank', rel: 'noopener', text: '💬 Send me a WhatsApp message'}));
    var share = el('button', {cls: 'btn', type: 'button', text: '🔗 Share this page'});
    share.addEventListener('click', function () {
      var data = {title: document.title, text: 'Congratulate ' + (c.shortName || '') + ' on passing out of the NYSC 🎉', url: location.href};
      if (navigator.share) navigator.share(data).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { share.textContent = '✓ Link copied'; });
    });
    btns.appendChild(share);
    var wall = el('div', {cls: 'wall'});
    var msgs = (c.wall || []).slice().reverse();
    if (!msgs.length) wall.appendChild(el('div', {cls: 'empty', text: 'Be the first: send a message and it will appear here.'}));
    msgs.forEach(function (m) {
      wall.appendChild(el('div', {cls: 'msg'}, [el('div', {cls: 'who'}, [m.name || 'A friend', el('span', {text: m.date || ''})]), el('div', {cls: 't', text: m.text || ''})]));
    });
    wrap.appendChild(el('section', {id: 'congratulate'}, [el('div', {cls: 'card congrats rv'}, [
      el('div', {cls: 'big', text: '🎉'}),
      el('h2', {text: 'Approve my pull request'}),
      el('p', {text: 'Send ' + (c.shortName || 'me') + ' a congratulation. The best messages go up on the Wall of love below.'}),
      btns,
      el('div', {cls: 'count'}, [el('b', {text: String(msgs.length)}), msgs.length === 1 ? ' congratulation so far' : ' congratulations so far']),
      wall
    ])]));

    /* footer */
    var socials = el('div', {cls: 'socials'});
    if (wa) socials.appendChild(el('a', {href: wa, target: '_blank', rel: 'noopener', 'aria-label': 'WhatsApp'}, [svg(ICONS.whatsapp)]));
    Object.keys(c.socials || {}).forEach(function (k) {
      var u = safe(c.socials[k]);
      if (u && ICONS[k]) socials.appendChild(el('a', {href: u, target: '_blank', rel: 'noopener', 'aria-label': k}, [svg(ICONS[k])]));
    });
    var foot = el('footer', null, [
      svg('<svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H1440 V18 C 1100 70, 700 -10, 0 40 Z" fill="#0b1110"/><path d="M0 40 C 700 -10, 1100 70, 1440 18" stroke="#3fb950" stroke-width="3" fill="none" opacity=".7"/></svg>'),
      el('div', {cls: 'container foot'}, [
        el('div', {cls: 'quote'}, ['"Served Nigeria. Building tomorrow."', el('small', {cls: 'mono', text: 'Built by ' + c.firstNames + ' ' + c.lastName + ' · Builder of CorperHQ'})]),
        socials.children.length ? socials : null
      ])
    ]);
    document.body.insertBefore(foot, document.getElementById('lb'));

    /* reveal on scroll and active nav link */
    var rv = Array.prototype.slice.call(document.querySelectorAll('.rv'));
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, {threshold: .12});
      rv.forEach(function (n) { io.observe(n); });
      var links = document.querySelectorAll('.links a');
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
        });
      }, {rootMargin: '-45% 0px -50% 0px'});
      ['home', 'about', 'moments', 'congratulate'].forEach(function (id) { var n = document.getElementById(id); if (n) so.observe(n); });
    } else rv.forEach(function (n) { n.classList.add('in'); });
  }

  function fact(icon, big, small) {
    return el('div', {cls: 'fact'}, [el('span', {cls: 'ic', text: icon}), el('div', null, [el('b', {text: big}), el('small', {text: small})])]);
  }

  var lb = document.getElementById('lb');
  var lbImg = lb.querySelector('img');
  function openLb(src) { lbImg.src = src; lb.classList.add('on'); }
  lb.addEventListener('click', function () { lb.classList.remove('on'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('on'); });

  fetch('config.json', {cache: 'no-cache'}).then(function (r) { return r.json(); }).then(render).catch(function () {
    app.textContent = 'Could not load the page settings (config.json). Check that it is valid JSON.';
  });
})();
