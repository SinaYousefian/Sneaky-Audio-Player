(() => {
  if (window.__sap) return;
  window.__sap = 1;

  const EXT = /\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|weba)$/i;
  let list = [], order = [], pos = 0, audio = null;
  let mode = 'idle';            // idle | play | pause
  let repeat = 0;               // 0 = off, 1 = repeat playlist, 2 = repeat one
  let shuffle = false, noAudio = false, blocked = false, errs = 0;

  // Collect audio URLs in document order (<audio> elements + links to audio files)
  const scan = () => {
    const foundUrls = new Set();
    document.querySelectorAll('audio,a[href]').forEach(element => {
      if (element.tagName === 'AUDIO') {
        let audioUrl = element.currentSrc || element.src;
        if (!audioUrl) { const srcTag = element.querySelector('source[src]');
                           audioUrl = srcTag && srcTag.src; }
        if (audioUrl) foundUrls.add(audioUrl);
      } else {
        try { if (EXT.test(new URL(element.href).pathname))
                 foundUrls.add(element.href); 
        } catch (_) {}
      }
    });
    return [...foundUrls];
  };

  // Build play order; `first` keeps the current track when shuffle is toggled mid-play
  const build = first => {
    order = list.map((_, i) => i);
    if (shuffle) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [order[i], order[j]] = [order[j], order[i]];
      }
      if (first != null) { 
        order.splice(order.indexOf(first), 1); 
        order.unshift(first); 
      }
    }
    pos = first == null || shuffle ? 0 : first;
  };

  const go = () => {
    audio.play().then(() => { blocked = false; }).catch(e => {
      if (e.name !== 'NotAllowedError') return;
      blocked = true; // browser autoplay policy: retry on the first click/key on the page
      const h = () => {
        removeEventListener('pointerdown', h, true);
        removeEventListener('keydown', h, true);
        if (mode === 'play' && audio) go();
      };
      addEventListener('pointerdown', h, true);
      addEventListener('keydown', h, true);
    });
  };

  const loadAudio = () => {
    if (!audio) {
      audio = new Audio();
      audio.onended = next;
      audio.onplaying = () => { errs = 0; blocked = false; };
      audio.onerror = () => { if (++errs >= order.length) stop(); else next(); };
    }
    audio.loop = repeat === 2;
    audio.src = list[order[pos]];
    go();
  };

  const next = () => {
    if (++pos >= order.length) {
      if (repeat !== 1) return stop();
      const freshList = scan();            // rescan so audio added later on is included too
      if (!freshList.length) return stop();
      list = freshList; build();
    }
    loadAudio();
  };

  const stop = () => {
    if (audio) {
      audio.onended = audio.onerror = audio.onplaying = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio = null;
    }
    mode = 'idle'; list = []; order = []; pos = 0; blocked = false; errs = 0;
  };

  const toggle = () => {
    if (mode === 'idle') {
      list = scan();
      noAudio = !list.length;
      if (noAudio) return;
      build(); mode = 'play'; loadAudio();
    } else if (mode === 'play') { audio.pause(); mode = 'pause'; }
    else { mode = 'play'; go(); }
  };

  const name = () => {
    try { return decodeURIComponent(new URL(list[order[pos]]).pathname.split('/').pop()) || ''; } catch (_) { return ''; }
  };

  const state = () => ({ m: mode, rep: repeat, shuf: shuffle, none: noAudio, blocked, i: mode === 'idle' ? 0 : pos + 1, n: list.length, t: mode === 'idle' ? '' : name() });

  chrome.runtime.onMessage.addListener((command, _, send) => {
    if (command === 't') toggle();
    else if (command === 'r') { repeat = (repeat + 1) % 3; if (audio) audio.loop = repeat === 2; }
    else if (command === 's') { shuffle = !shuffle; if (mode !== 'idle') build(order[pos]); }
    else if (command === 'x') { stop(); noAudio = false; }
    send(state());
  });

  // Tab closed => this script dies with the page and audio stops. This also covers back/forward cache.
  addEventListener('pagehide', stop);
})();
