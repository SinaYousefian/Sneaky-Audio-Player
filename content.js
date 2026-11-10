(() => {
  if (window.__sap) return;
  window.__sap = 1;

  const EXT = /\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|weba)$/i;
  let list = [], order = [], pos = 0, a = null;
  let mode = 'idle';            // idle | play | pause
  let rep = 0;               // 0 = off, 1 = repeat playlist, 2 = repeat one
  let shuf = false, none = false, blocked = false, errs = 0;

  // Collect audio URLs in document order (<audio> elements + links to audio files)
  const scan = () => {
    const s = new Set();
    document.querySelectorAll('audio,a[href]').forEach(e => {
      if (e.tagName === 'AUDIO') {
        let u = e.currentSrc || e.src;
        if (!u) { const c = e.querySelector('source[src]'); u = c && c.src; }
        if (u) s.add(u);
      } else {
        try { if (EXT.test(new URL(e.href).pathname)) s.add(e.href); } catch (_) {}
      }
    });
    return [...s];
  };

  // Build play order; `first` keeps the current track when shuffle is toggled mid-play
  const build = first => {
    order = list.map((_, i) => i);
    if (shuf) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [order[i], order[j]] = [order[j], order[i]];
      }
      if (first != null) { order.splice(order.indexOf(first), 1); order.unshift(first); }
    }
    pos = first == null || shuf ? 0 : first;
  };

  const go = () => {
    a.play().then(() => { blocked = false; }).catch(e => {
      if (e.name !== 'NotAllowedError') return;
      blocked = true; // browser autoplay policy: retry on the first click/key on the page
      const h = () => {
        removeEventListener('pointerdown', h, true);
        removeEventListener('keydown', h, true);
        if (mode === 'play' && a) go();
      };
      addEventListener('pointerdown', h, true);
      addEventListener('keydown', h, true);
    });
  };

  const load = () => {
    if (!a) {
      a = new Audio();
      a.onended = next;
      a.onplaying = () => { errs = 0; blocked = false; };
      a.onerror = () => { if (++errs >= order.length) stop(); else next(); };
    }
    a.loop = rep === 2;
    a.src = list[order[pos]];
    go();
  };

  const next = () => {
    if (++pos >= order.length) {
      if (rep !== 1) return stop();
      const n = scan();            // rescan so audio added later on is included too
      if (!n.length) return stop();
      list = n; build();
    }
    load();
  };

  const stop = () => {
    if (a) { a.onended = a.onerror = a.onplaying = null; a.pause(); a.removeAttribute('src'); a.load(); a = null; }
    mode = 'idle'; list = []; order = []; pos = 0; blocked = false; errs = 0;
  };

  const toggle = () => {
    if (mode === 'idle') {
      list = scan();
      none = !list.length;
      if (none) return;
      build(); mode = 'play'; load();
    } else if (mode === 'play') { a.pause(); mode = 'pause'; }
    else { mode = 'play'; go(); }
  };

  const name = () => {
    try { return decodeURIComponent(new URL(list[order[pos]]).pathname.split('/').pop()) || ''; } catch (_) { return ''; }
  };

  const state = () => ({ m: mode, rep, shuf, none, blocked, i: mode === 'idle' ? 0 : pos + 1, n: list.length, t: mode === 'idle' ? '' : name() });

  chrome.runtime.onMessage.addListener((c, _, send) => {
    if (c === 't') toggle();
    else if (c === 'r') { rep = (rep + 1) % 3; if (a) a.loop = rep === 2; }
    else if (c === 's') { shuf = !shuf; if (mode !== 'idle') build(order[pos]); }
    else if (c === 'x') { stop(); none = false; }
    send(state());
  });

  // Tab closed => this script dies with the page and audio stops. This also covers back/forward cache.
  addEventListener('pagehide', stop);
})();
