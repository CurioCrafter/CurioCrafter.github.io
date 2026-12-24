// Ink: headings are outlines until they scroll into view, then each letter lights, like the intro.
(() => {
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Split each .ink heading into letter spans (the heading keeps its accessible name).
  document.querySelectorAll(".ink").forEach(h => {
    h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const tok of n.textContent.split(/(\s+)/)) { // words stay whole so a heading never wraps mid-word
          if (!tok) continue;
          if (/^\s+$/.test(tok)) { frag.append(tok); continue; }
          const w = document.createElement("span");
          w.className = "w"; w.setAttribute("aria-hidden", "true");
          for (const ch of tok) {
            const s = document.createElement("span");
            s.className = "l"; s.textContent = ch; s.style.setProperty("--i", i++);
            w.append(s);
          }
          frag.append(w);
        }
        n.replaceWith(frag);
      } else walk(n);
    });
    walk(h);
  });
  const inks = [...document.querySelectorAll(".ink")];
  if (still || !("IntersectionObserver" in window)) inks.forEach(h => h.classList.add("lit"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("lit"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -18% 0px" });
    inks.forEach(h => io.observe(h));
  }

  // Bar: rule once scrolled, current section marked. The native popover only needs help to close after a link is chosen.
  const nav = document.getElementById("nav");
  const links = [...nav.querySelectorAll("[data-covers]")];
  const covers = links.flatMap(a => a.dataset.covers.split(" ").map(id => [document.getElementById(id), a]));
  covers.push([document.getElementById("contact"), null]);
  const onScroll = () => {
    root.classList.toggle("scrolled", scrollY > 40);
    let cur = null;
    for (const [section, a] of covers) if (section.getBoundingClientRect().top <= innerHeight * 0.3) cur = a;
    links.forEach(a => a === cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const closeNav = () => { if (nav.matches(":popover-open")) nav.hidePopover(); };
  nav.addEventListener("click", e => { if (e.target.closest("a")) closeNav(); });
  matchMedia("(min-width: 1200px)").addEventListener("change", closeNav);

  // Silent loops play while in view, each with a real Pause button. With reduced motion or data saver they wait for Play.
  const calm = still || !!(navigator.connection && navigator.connection.saveData);
  const ICON = { play: "M8 5.5v13l11-6.5z", pause: "M7 5h4v14H7zM13 5h4v14h-4z" };
  const held = new WeakSet(), seen = new WeakSet();
  const play = v => v.play().catch(() => {});
  const sight = new IntersectionObserver(es => es.forEach(({ target: v, intersectionRatio }) => {
    const on = intersectionRatio >= 0.5;
    if (on) seen.add(v); else seen.delete(v);
    if (on && !held.has(v)) play(v); else if (!on) v.pause();
  }), { threshold: 0.5 });
  document.querySelectorAll(".clip").forEach(v => {
    v.controls = false;
    if (calm) held.add(v);
    const b = document.createElement("button");
    b.type = "button"; b.className = "clip-btn";
    const label = () => {
      const on = !v.paused;
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? ICON.pause : ICON.play}"/></svg>${on ? "Pause" : "Play"}`;
      b.setAttribute("aria-label", (on ? "Pause: " : "Play: ") + v.getAttribute("aria-label"));
    };
    v.addEventListener("play", label); v.addEventListener("pause", label); label();
    b.addEventListener("click", () => { if (v.paused) { held.delete(v); play(v); } else { held.add(v); v.pause(); } });
    v.parentElement.querySelector(".clip-row").append(b);
    sight.observe(v);
  });

  // One button of a group is pressed at a time.
  const choose = (group, pick) => group.querySelectorAll("button").forEach((btn, _, all) => btn.addEventListener("click", () => {
    all.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    pick(btn);
  }));

  // Shipwreck clips
  const clip = document.querySelector("[data-clips]");
  choose(document.querySelector(".stage .tabs"), btn => {
    clip.pause();
    clip.poster = btn.dataset.src + ".webp";
    clip.src = btn.dataset.src + ".mp4";
    document.querySelector(".clip-text").textContent = btn.dataset.text;
    if (!held.has(clip) && seen.has(clip)) play(clip);
  });

  // CurioMesh before and after
  const ba = document.querySelector(".ba"), range = ba.querySelector("input");
  const slide = () => { range.parentElement.style.setProperty("--at", range.value + "%"); range.setAttribute("aria-valuetext", range.value + "% original"); };
  range.addEventListener("input", slide); slide();
  choose(ba.querySelector(".ba-pick"), btn => {
    for (const side of ["before", "after"]) ba.querySelector(".ba-" + side).src = `media/cm-${btn.dataset.model}-${side}.webp`;
    ba.querySelector(".ba-before").alt = `Original ${btn.textContent.toLowerCase()} in wireframe: dense triangles`;
    ba.querySelector("figcaption").textContent = btn.dataset.text;
  });

  // Links that open a dialog instead; a new-tab click still works as a link.
  const opens = (selector, open) => document.querySelectorAll(selector).forEach(a => a.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); open(a);
  }));

  // Videos with sound share one player. The browser gives focus back to the link when the dialog closes.
  const cinema = document.querySelector(".cinema"), box = cinema.querySelector(".cinema-box"), film = cinema.querySelector("video");
  const seek = cinema.querySelector("input"), time = cinema.querySelector(".cinema-time"), act = n => cinema.querySelector(`[data-act="${n}"]`);
  const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  const flip = () => film.paused ? play(film) : film.pause();
  const tick = () => {
    const d = Math.round(film.duration) || 0, t = film.currentTime;
    seek.value = d ? t / d * 100 : 0;
    seek.setAttribute("aria-valuetext", `${mmss(t)} of ${mmss(d)}`);
    time.textContent = `${mmss(t)} / ${mmss(d)}`;
  };
  const state = () => {
    act("play").querySelector("path").setAttribute("d", film.paused ? ICON.play : ICON.pause);
    act("play").setAttribute("aria-label", film.paused ? "Play" : "Pause");
    act("mute").setAttribute("aria-pressed", String(film.muted));
  };
  ["timeupdate", "durationchange", "emptied"].forEach(e => film.addEventListener(e, tick));
  ["play", "pause", "volumechange"].forEach(e => film.addEventListener(e, state));
  film.addEventListener("click", flip);
  seek.addEventListener("input", () => { if (film.duration) film.currentTime = seek.value / 100 * film.duration; });
  act("play").addEventListener("click", flip);
  act("mute").addEventListener("click", () => { film.muted = !film.muted; });
  act("full").addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
    else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen(); // iPhone
  });
  act("close").addEventListener("click", () => cinema.close());
  cinema.addEventListener("click", e => { if (e.target === cinema) cinema.close(); });
  cinema.addEventListener("keydown", e => { if (e.key === " " && !e.target.closest("button, input")) { e.preventDefault(); flip(); } });
  cinema.addEventListener("close", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    film.pause(); film.removeAttribute("src"); film.load();
  });
  opens("[data-trailer], [data-video]", a => {
    const short = a.hasAttribute("data-video");
    cinema.style.setProperty("--r", short ? 9 / 16 : 16 / 9);
    cinema.setAttribute("aria-label", short ? a.textContent.trim() : "Shipwreck Discovery trailer");
    film.poster = short ? a.querySelector("img").src : "media/reel.webp";
    film.src = a.getAttribute("href");
    cinema.showModal(); state(); play(film);
  });

  // The aquarium opens in a dialog; the iframe is emptied on close so audio stops.
  const player = document.querySelector(".player"), frame = player.querySelector("iframe");
  opens("[data-play]", a => {
    frame.src = a.dataset.play;
    player.querySelector(".player-title").textContent = a.dataset.title;
    player.setAttribute("aria-label", a.dataset.title + " demo");
    player.querySelector(".player-out").href = a.getAttribute("href");
    player.showModal();
  });
  player.addEventListener("close", () => { frame.src = "about:blank"; });
})();

// Contact form: sends through the Job Desk worker to Andrew's inbox, with a Cloudflare Turnstile token.
// The check loads when the form is first opened and never blocks sending: without a token the message is held for Andrew.
(function () {
  var dlg = document.getElementById('msg'), form = document.getElementById('msg-form');
  if (!dlg) return;
  var status = form.querySelector('.msg-status'), opened = 0, token = '', widget;
  function loadCheck() {
    if (window.messageCheckReady) return;
    window.messageCheckReady = function () {
      widget = window.turnstile.render('#msg-check', { sitekey: form.dataset.sitekey, theme: 'dark',
        callback: function (t) { token = t; }, 'expired-callback': function () { token = ''; }, 'error-callback': function () { token = ''; } });
    };
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=messageCheckReady';
    document.head.appendChild(s);
  }
  function waitForToken() { // at most 5 seconds
    var end = Date.now() + 5000;
    return new Promise(function (done) { (function look() { if (token || Date.now() > end) done(); else setTimeout(look, 200); })(); });
  }
  document.querySelectorAll('[data-message]').forEach(function (b) { b.addEventListener('click', function () { opened = Date.now(); status.textContent = ''; dlg.showModal(); loadCheck(); }); });
  form.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); });
  var FAILED = 'That didn’t send. Please email me instead.';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('[type=submit]'), d = Object.fromEntries(new FormData(form)), started = opened;
    delete d['cf-turnstile-response'];
    btn.disabled = true; status.textContent = 'Sending…';
    waitForToken().then(function () {
      if (!dlg.open || opened !== started) return; // cancelled while waiting: don't send
      d.site = 'andrew'; d.elapsed = Date.now() - opened; d.turnstile = token;
      return fetch('https://job-finder.andrewrainsberger.workers.dev/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().then(function (j) { return r.ok ? '' : j.error || FAILED; }); })
        .catch(function () { return FAILED; })
        .then(function (problem) {
          if (!problem) form.reset();
          status.textContent = problem || 'Thanks! Your message is on its way.';
          token = ''; // a token works once
          if (widget !== undefined) window.turnstile.reset(widget);
        });
    }).finally(function () { btn.disabled = false; });
  });
})();

// Interactive demos. The Job Desk's GitHub Action copies published posts and approved demos into
// /blog and /demos; nothing unpublished is ever in this repo.
(function () {
  function json(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }); }
  json('/demos/placements.json').then(function (list) {
    if (!list.length) return;
    var placed = 0;
    list.forEach(function (d) {
      var section = d.place.indexOf('home-') === 0 && document.getElementById(d.place.slice(5));
      if (!section) return;
      var band = document.createElement('section');
      band.className = section.matches('.builds *') ? 'demo-slot' : 'stop demo-slot'; // inside the Builds list it is a row
      var mount = document.createElement('div');
      mount.className = 'andrew';
      mount.setAttribute('data-demo', d.id);
      band.appendChild(mount);
      var after = section;
      while (after.nextElementSibling && after.nextElementSibling.classList.contains('demo-slot')) after = after.nextElementSibling;
      after.after(band);
      placed++;
    });
    if (placed) { var s = document.createElement('script'); s.src = '/demos/demos.js'; document.body.appendChild(s); }
  });
})();
// --bar-h is the height of the fixed bar, for whatever sits under it.
(function () {
  var bar = document.querySelector('.bar');
  if (!bar || !window.ResizeObserver) return;
  new ResizeObserver(function () { document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px'); }).observe(bar);
})();
