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
  function icon(path) { return svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'); }
  // only files from this site's media folder or https links are used
  function safe(u) { return typeof u === 'string' && (/^media\/[\w.\-]+$/.test(u) || /^https:\/\//.test(u)) ? u : null; }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function mmss(s) { s = Math.round(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

  var P = {
    card: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-3 8h6a3 3 0 0 0-6 0zm9-7v2h6V9zm0 4v2h4v-2z',
    pin: 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z',
    cal: 'M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3zM5 9v10h14V9zm2 2h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2zm-8 4h2v2H7zm4 0h2v2h-2z',
    arrow: 'M13.3 5.3 12 6.6l4.4 4.4H4v2h12.4L12 17.4l1.3 1.3L20 12z',
    user: 'M12 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM3 21a9 9 0 0 1 18 0z',
    gallery: 'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 13h14l-4.5-6-3.5 4.5-2.5-3z',
    play: 'M7 4v16l13-8z',
    chat: 'M12 3C6.5 3 2 6.8 2 11.5c0 2.6 1.4 4.9 3.6 6.5L5 22l4.3-2.4c.9.2 1.8.3 2.7.3 5.5 0 10-3.8 10-8.5S17.5 3 12 3z',
    send: 'M2 21 23 12 2 3v7l15 2-15 2z',
    share: 'M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z'
  };
  var SOCIAL = {
    instagram: 'M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM21.9 7a5.4 5.4 0 0 0-1.5-3.9A5.4 5.4 0 0 0 16.6 1.6C15 1.5 9 1.5 7.4 1.6A5.4 5.4 0 0 0 3.5 3.1 5.4 5.4 0 0 0 2 7c-.1 1.6-.1 7.6 0 9.2a5.4 5.4 0 0 0 1.5 3.9 5.4 5.4 0 0 0 3.9 1.5c1.6.1 7.6.1 9.2 0a5.4 5.4 0 0 0 3.9-1.5 5.4 5.4 0 0 0 1.5-3.9c.1-1.6.1-7.6-.1-9.2z',
    tiktok: 'M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.1-2.8V9.1a6.2 6.2 0 1 0 5.4 6.1V8.6a7.7 7.7 0 0 0 4.5 1.4V6.8A4.5 4.5 0 0 1 16.6 2z',
    x: 'M17.8 2.3h3.3l-7.2 8.2 8.5 11.2h-6.6l-5.2-6.8-6 6.8H1.3l7.7-8.8L.9 2.3h6.8l4.7 6.2zm-1.2 17.4h1.8L6.6 4.2H4.6z',
    facebook: 'M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.5c-4 0-4.9 3-4.9 4.9v2.1H6.8v4h2.3v10h4.9v-10h3.3l.4-4z',
    youtube: 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3z',
    linkedin: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v12H3zm6.5 0h3.8v1.7h.1a4.2 4.2 0 0 1 3.8-2c4 0 4.8 2.6 4.8 6.1v6.2h-4v-5.5c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.6h-4z',
    github: 'M12 1.3a10.7 10.7 0 0 0-3.4 20.9c.5.1.7-.2.7-.5v-1.9c-3 .6-3.6-1.4-3.6-1.4a2.8 2.8 0 0 0-1.2-1.6c-1-.7.1-.6.1-.6a2.2 2.2 0 0 1 1.6 1.1 2.3 2.3 0 0 0 3.1.9 2.3 2.3 0 0 1 .7-1.4c-2.4-.3-4.9-1.2-4.9-5.3a4.1 4.1 0 0 1 1.1-2.9 3.8 3.8 0 0 1 .1-2.8s.9-.3 2.9 1.1a10 10 0 0 1 5.3 0c2-1.4 2.9-1.1 2.9-1.1a3.8 3.8 0 0 1 .1 2.8 4.1 4.1 0 0 1 1.1 2.9c0 4.1-2.5 5-4.9 5.3a2.6 2.6 0 0 1 .7 2v2.9c0 .3.2.6.7.5A10.7 10.7 0 0 0 12 1.3z',
    telegram: 'M21.9 3.6 18.7 19c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 12.7l-4.8-1.5c-1-.3-1-1 .2-1.5L20.5 2.4c.9-.3 1.6.2 1.4 1.2z',
    whatsapp: 'M12 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.4A9.9 9.9 0 1 0 12 2zm5.8 14.1c-.2.7-1.4 1.3-2 1.4a4 4 0 0 1-1.8-.1 16 16 0 0 1-1.7-.6 13 13 0 0 1-5-4.4 5.6 5.6 0 0 1-1.2-3 3.2 3.2 0 0 1 1-2.4 1 1 0 0 1 .8-.4h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6a8.6 8.6 0 0 0 1.6 2 7.9 7.9 0 0 0 2.3 1.4c.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3a2.4 2.4 0 0 1-.2 1.3z'
  };

  function render(c) {
    app.textContent = '';
    document.getElementById('navName').textContent = c.navName || c.lastName || '';
    var wa = digits(c.whatsapp) ? 'https://wa.me/' + digits(c.whatsapp) + '?text=' + encodeURIComponent(c.whatsappText || '') : null;

    /* ---------- hero ---------- */
    var heroPhoto = el('div', {cls: 'hero-photo'}, [
      safe(c.heroImage) ? el('img', {src: safe(c.heroImage), alt: c.firstNames + ' ' + c.lastName, fetchpriority: 'high'}) : null
    ]);
    if (c.heroPosition) heroPhoto.style.setProperty('--hero-pos', String(c.heroPosition).replace(/[^\d% .]/g, ''));
    app.appendChild(el('header', {cls: 'hero', id: 'home'}, [
      heroPhoto,
      svg('<svg class="hero-swoosh" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true"><path d="M400 0 C 380 170, 300 300, 110 400 L400 400 Z" fill="#16a34a" opacity=".55"/><path d="M400 70 C 370 220, 300 330, 190 400 L400 400 Z" fill="#15803d"/><path d="M400 150 C 380 270, 330 350, 270 400 L400 400 Z" fill="#0b4d2a"/><path d="M400 0 C 380 170, 300 300, 110 400" stroke="#86efac" stroke-width="3" fill="none" opacity=".7"/></svg>'),
      el('div', {cls: 'wrap hero-in'}, [
        el('span', {cls: 'chip-top'}, [el('span', {cls: 'seal', 'aria-hidden': 'true', text: '✓'}), c.batch]),
        el('h1', null, [el('span', {text: c.firstNames}), el('span', {cls: 'g', text: c.lastName})]),
        el('p', {cls: 'tagline', text: c.tagline}),
        svg('<svg class="underline" viewBox="0 0 130 12" aria-hidden="true"><path d="M3 9 C 40 2, 90 2, 127 6" stroke="#22c55e" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'),
        el('div', {cls: 'facts'}, [
          fact(P.card, c.stateCode, 'NYSC state code'),
          fact(P.pin, c.state, 'Place of service'),
          fact(P.cal, 'Passed Out', c.popDate)
        ]),
        el('a', {cls: 'cta', href: '#contact'}, [el('span', {cls: 'long', text: '🎉 Congratulate me on my service year!'}), el('span', {cls: 'short', text: '🎉 Congratulate me!'}), el('span', {cls: 'arr'}, [icon(P.arrow)])])
      ])
    ]));

    var wrap = el('div', {cls: 'wrap'});
    app.appendChild(wrap);

    /* ---------- status + about ---------- */
    var fill = el('div', {cls: 'fill'});
    var tags = (c.tags || []).map(function (t) {
      if (/corperhq/i.test(t) && c.corperhq && safe(c.corperhq.url)) return el('a', {cls: 'tag', href: safe(c.corperhq.url), target: '_blank', rel: 'noopener', text: t + ' ↗'});
      return el('span', {cls: 'tag', text: t});
    });
    wrap.appendChild(el('section', {id: 'about'}, [el('div', {cls: 'row2'}, [
      el('div', {cls: 'card status rv'}, [
        safe(c.statusImage) ? el('img', {cls: 'bgimg', src: safe(c.statusImage), alt: '', loading: 'lazy'}) : null,
        el('div', {cls: 'st-head'}, [el('span', {cls: 'dot'}), 'NYSC Status']),
        el('h3', null, [c.statusTitle || 'Passed Out', el('span', {cls: 'flag', 'aria-label': 'Nigerian flag'}, [el('i'), el('i'), el('i')])]),
        el('div', {cls: 'sub'}, [c.batch.replace(/^NYSC\s*/, ''), el('b', {text: '•'}), c.state]),
        el('div', {cls: 'bar'}, [el('div', {cls: 'track'}, [fill]), el('b', {text: '100%'})]),
        el('div', {cls: 'st-date'}, [icon(P.cal), 'Passing Out Parade: ' + c.popDate])
      ]),
      el('div', {cls: 'card about rv'}, [
        el('h2', {cls: 'card-title'}, [icon(P.user), 'About Me']),
        el('p', {text: c.about}),
        el('div', {cls: 'tags'}, tags)
      ])
    ])]));
    setTimeout(function () { fill.style.width = '100%'; }, 500);

    /* ---------- media gallery ---------- */
    var photos = (c.photos || []).filter(safe);
    var videos = (c.videos || []).filter(function (v) { return safe(v.src); });
    var pGrid = el('div', {cls: 'photos'});
    var vGrid = el('div', {cls: 'videos'});
    var all = false;
    var toggle = el('button', {cls: 'viewall', type: 'button'});
    function videoBox(v, tall) {
      var box = el('div', {cls: 'vbox'});
      box.style.aspectRatio = tall ? '4 / 5' : (window.innerWidth <= 640 ? '16 / 11' : '1.48 / 1');
      var dur = el('span', {cls: 'dur', text: '--:--'});
      var probe = document.createElement('video');
      probe.preload = 'metadata'; probe.src = v.src;
      probe.addEventListener('loadedmetadata', function () { if (isFinite(probe.duration)) dur.textContent = mmss(probe.duration); });
      box.appendChild(safe(v.poster) ? el('img', {src: safe(v.poster), alt: v.caption || 'Video', loading: 'lazy'}) : el('div'));
      box.appendChild(el('span', {cls: 'play'}, [icon(P.play)]));
      box.appendChild(dur);
      box.appendChild(el('button', {cls: 'hit', type: 'button', 'aria-label': 'Play video: ' + (v.caption || ''), onclick: function () {
        box.textContent = '';
        var vid = el('video', {src: v.src, controls: '', playsinline: '', autoplay: ''});
        box.appendChild(vid);
        var p = vid.play(); if (p && p.catch) p.catch(function () {});
      }}));
      return el('div', null, [box, v.caption ? el('div', {cls: 'vcap', text: v.caption}) : null]);
    }
    function drawMedia() {
      pGrid.textContent = ''; vGrid.textContent = '';
      (all ? photos : photos.slice(0, 3)).forEach(function (p, i) {
        pGrid.appendChild(el('button', {type: 'button', 'aria-label': 'Open photo ' + (i + 1), onclick: function () { openLb(p); }}, [el('img', {src: p, alt: 'Photo ' + (i + 1), loading: 'lazy'})]));
      });
      (all ? videos : videos.slice(0, 1)).forEach(function (v) { vGrid.appendChild(videoBox(v, all)); });
      toggle.textContent = '';
      toggle.appendChild(document.createTextNode(all ? 'Show less' : 'View All'));
      toggle.appendChild(icon(P.arrow));
    }
    toggle.addEventListener('click', function () { all = !all; drawMedia(); if (!all) document.getElementById('moments').scrollIntoView(); });
    wrap.appendChild(el('section', {id: 'moments'}, [el('div', {cls: 'card rv'}, [
      el('div', {cls: 'media-head'}, [el('h2', {cls: 'card-title'}, [el('span', {cls: 'ic-box'}, [icon(P.gallery)]), 'Media Gallery']), toggle]),
      el('div', {cls: 'media-grid'}, [
        el('div', null, [el('div', {cls: 'subhead'}, [el('span', {cls: 'barl'}), 'Photos']), pGrid]),
        el('div', null, [el('div', {cls: 'subhead'}, [icon(P.play), 'Videos']), vGrid])
      ])
    ])]));
    drawMedia();

    /* ---------- contact: write a message + wall of love ---------- */
    var fb = c.firebase || {};
    var live = !!(fb.projectId && fb.appId);
    var btns = el('div', {cls: 'cbtns'});
    if (wa) btns.appendChild(el('a', {cls: 'btn', href: wa, target: '_blank', rel: 'noopener'}, [icon(SOCIAL.whatsapp), 'WhatsApp me']));
    var shareLabel = el('span', {text: 'Share this page'});
    btns.appendChild(el('button', {cls: 'btn', type: 'button', onclick: function () {
      var data = {title: document.title, text: 'Congratulate ' + (c.shortName || '') + ' on passing out of the NYSC 🎉', url: location.href};
      if (navigator.share) navigator.share(data).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { shareLabel.textContent = 'Link copied ✓'; });
    }}, [icon(P.share), shareLabel]));

    var wall = el('div', {cls: 'wall'});
    var countEl = el('span');
    var curated = (c.wall || []).map(function (m) { return {name: m.name, text: m.text, label: m.date || ''}; }).reverse();
    var liveMsgs = [];
    function drawWall() {
      var msgs = liveMsgs.concat(curated);
      wall.textContent = '';
      countEl.textContent = msgs.length + (msgs.length === 1 ? ' message' : ' messages');
      if (!msgs.length) wall.appendChild(el('div', {cls: 'empty', text: 'No messages yet. Be the first to congratulate ' + (c.shortName || 'me') + '! 🎉'}));
      msgs.forEach(function (m) { wall.appendChild(note(m)); });
    }

    var form = null;
    if (live) {
      var nameIn = el('input', {type: 'text', maxlength: '40', placeholder: 'Your name', 'aria-label': 'Your name', autocomplete: 'name', required: ''});
      var textIn = el('textarea', {maxlength: '280', rows: '4', placeholder: 'Write your congratulations…', 'aria-label': 'Your message', required: ''});
      var counter = el('span', {cls: 'counter', text: '0/280'});
      var status = el('div', {cls: 'fstatus', role: 'status'});
      var send = el('button', {cls: 'btn primary send', type: 'submit'}, [icon(P.send), 'Send congratulations']);
      textIn.addEventListener('input', function () { counter.textContent = textIn.value.length + '/280'; });
      var quick = el('div', {cls: 'quick'}, ['🎉', '🇳🇬', '👏', '💚', '🥳', '🙌'].map(function (e) {
        return el('button', {type: 'button', 'aria-label': 'Add ' + e, text: e, onclick: function () { if (textIn.value.length < 276) { textIn.value += e; textIn.dispatchEvent(new Event('input')); textIn.focus(); } }});
      }));
      form = el('form', {cls: 'wform', novalidate: ''}, [nameIn, textIn, el('div', {cls: 'frow'}, [quick, counter]), send, status]);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var name = nameIn.value.trim(), text = textIn.value.trim();
        if (!name || !text) { status.textContent = 'Please add your name and a message.'; return; }
        var last = +localStorage.getItem('popLastPost') || 0;
        if (Date.now() - last < 60000) { status.textContent = 'Thank you! Please wait a minute before sending another.'; return; }
        send.disabled = true; status.textContent = 'Sending…';
        db.then(function (d) { return d.add(name.slice(0, 40), text.slice(0, 280)); }).then(function () {
          localStorage.setItem('popLastPost', String(Date.now()));
          textIn.value = ''; counter.textContent = '0/280';
          status.textContent = 'Sent! Thank you 💚 Your message is on the wall.';
          thanks(c.thankYou, name);
        }).catch(function () { status.textContent = 'Could not send. Check your connection and try again.'; })
          .then(function () { send.disabled = false; });
      });
      var db = connect(fb, function (msgs) { liveMsgs = msgs; drawWall(); });
      db.catch(function () { countEl.textContent = 'offline'; });
    }
    drawWall();

    wrap.appendChild(el('section', {id: 'contact'}, [el('div', {cls: 'card contact rv'}, [
      el('div', {cls: 'cleft'}, [
        el('h2', {cls: 'card-title'}, [icon(P.chat), 'Congratulate me']),
        el('p', {text: live ? 'Leave a message for ' + (c.shortName || 'me') + '. It appears on the Wall of love straight away.' : 'Thank you for celebrating with me! Send ' + (c.shortName || 'me') + ' a message.'}),
        form,
        btns
      ]),
      el('div', {cls: 'cright'}, [el('div', {cls: 'wall-head'}, [el('span', {cls: 'wt'}, ['💚 Wall of love']), countEl]), wall])
    ])]));

    /* ---------- footer ---------- */
    var socials = el('div', {cls: 'socials'});
    if (wa) socials.appendChild(el('a', {href: wa, target: '_blank', rel: 'noopener', 'aria-label': 'WhatsApp'}, [icon(SOCIAL.whatsapp)]));
    Object.keys(c.socials || {}).forEach(function (k) {
      var u = safe(c.socials[k]);
      if (u && SOCIAL[k]) socials.appendChild(el('a', {href: u, target: '_blank', rel: 'noopener', 'aria-label': k}, [icon(SOCIAL[k])]));
    });
    document.body.insertBefore(el('footer', null, [
      svg('<svg class="wave" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C 400 120, 900 0, 1440 50 V110 H0 Z" fill="#06301a"/><path d="M0 40 C 400 120, 900 0, 1440 50" stroke="#22c55e" stroke-width="5" fill="none"/><path d="M0 62 C 420 125, 950 30, 1440 70" stroke="#16a34a" stroke-width="2" fill="none" opacity=".5"/></svg>'),
      el('div', {cls: 'wrap foot'}, [
        el('div', {cls: 'quote'}, ['"' + (c.quote || c.tagline) + '"',
          svg('<svg viewBox="0 0 90 10" aria-hidden="true"><path d="M3 7 C 30 2, 60 2, 87 5" stroke="#22c55e" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'),
          el('small', {text: 'Built by ' + c.firstNames + ' ' + c.lastName + ' · Builder of CorperHQ'})]),
        socials.children.length ? socials : null
      ])
    ]), document.getElementById('lb'));

    /* ---------- reveal on scroll + active nav link ---------- */
    var rv = Array.prototype.slice.call(document.querySelectorAll('.rv'));
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, {threshold: .1});
      rv.forEach(function (n) { io.observe(n); });
      var links = document.querySelectorAll('.links a');
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
        });
      }, {rootMargin: '-45% 0px -50% 0px'});
      ['home', 'about', 'moments', 'contact'].forEach(function (id) { var n = document.getElementById(id); if (n) so.observe(n); });
    } else rv.forEach(function (n) { n.classList.add('in'); });
  }


  var COLORS = ['#16a34a', '#0ea5e9', '#f59e0b', '#a855f7', '#ef4444', '#14b8a6', '#ec4899'];
  function ago(d) {
    if (!d) return 'just now';
    var s = (Date.now() - d.getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    return d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'});
  }
  function note(m) {
    var name = String(m.name || 'A friend');
    var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    var initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join('');
    var av = el('span', {cls: 'av', text: initials || '?'}); av.style.background = COLORS[h % COLORS.length];
    return el('div', {cls: 'msg'}, [
      el('div', {cls: 'who'}, [av, el('div', null, [el('b', {text: name}), el('small', {text: m.label != null ? m.label : ago(m.at)})])]),
      el('div', {cls: 't', text: String(m.text || '')})
    ]);
  }
  // Live wall: Firebase Firestore, loaded only when config.json has firebase settings
  function connect(fb, onChange) {
    var V = 'https://www.gstatic.com/firebasejs/10.14.1/';
    // apiKey can be left empty on Firebase Hosting: it is read from the site's own /__/firebase/init.json
    var keys = fb.apiKey ? Promise.resolve(fb) : fetch('/__/firebase/init.json').then(function (r) { return r.json(); });
    return Promise.all([keys, import(V + 'firebase-app.js'), import(V + 'firebase-firestore.js')]).then(function (mods) {
      var k = mods[0], A = mods[1], F = mods[2];
      var app = A.initializeApp({apiKey: fb.apiKey || k.apiKey, authDomain: fb.authDomain || k.authDomain, projectId: fb.projectId, appId: fb.appId});
      var store = F.getFirestore(app);
      var col = F.collection(store, 'wall');
      F.onSnapshot(F.query(col, F.orderBy('createdAt', 'desc'), F.limit(300)), function (snap) {
        onChange(snap.docs.map(function (d) { var x = d.data(); return {name: x.name, text: x.text, at: x.createdAt ? x.createdAt.toDate() : null}; }));
      });
      return {add: function (name, text) { return F.addDoc(col, {name: name, text: text, createdAt: F.serverTimestamp()}); }};
    });
  }


  function thanks(t, name) {
    t = t || {};
    var fill = function (s) { return String(s || '').split('{name}').join(name.split(/\s+/)[0]); };
    var box = el('div', {cls: 'ty', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Thank you'});
    function close() { box.classList.remove('on'); setTimeout(function () { box.remove(); }, 300); }
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.appendChild(el('div', {cls: 'ty-card'}, [
      el('div', {cls: 'ty-emoji', 'aria-hidden': 'true', text: '🎉🎄✨'}),
      el('h3', {text: fill(t.title || 'Thank you, {name}! 💚')}),
      el('div', {cls: 'ty-lines'}, (t.lines || []).map(function (l) { return el('p', {text: fill(l)}); })),
      t.sign ? el('div', {cls: 'ty-sign', text: '— ' + t.sign}) : null,
      el('button', {cls: 'btn primary', type: 'button', text: 'Close', onclick: close})
    ]));
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add('on'); });
  }

  function fact(path, big, small) {
    return el('div', {cls: 'fact'}, [icon(path), el('div', null, [el('b', {text: big}), el('small', {text: small})])]);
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
