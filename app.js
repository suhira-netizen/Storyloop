/* Storyloop front end. Plain JavaScript, no build step, works on any static host.
   design-system.json is the single source for colours, fonts, bubbles, genre lighting and the AI prompt standard. */
(function () {
  const DATA = window.STORYLOOP_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = $("#app"), viewer = $("#viewer");
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } };
  const findSeries = id => DATA.series.find(s => s.id === id);
  const STYLE_IMAGES = ["style-1.jpg", "style-2.jpg", "style-3.jpg"];
  let toastT;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3200); }

  /* ---------- design system ---------- */
  let DS = null;
  const GENRE_FALLBACK = { Drama: ["#FFC184", "#173B48"], Mystery: ["#D9E6FF", "#17283D"], Romance: ["#FFD0B0", "#49304C"], Thriller: ["#FFD09A", "#102E36"], Fantasy: ["#FFE0A0", "#302354"] };
  const fontStack = (name, fb) => `"${String(name).replace(/["\\;{}<>]/g, "")}", ${fb}`;
  function applyDS(ds) {
    DS = ds;
    const r = document.documentElement.style;
    Object.entries(ds.colors || {}).forEach(([k, v]) => r.setProperty("--c-" + k, v));
    const f = ds.fonts || {};
    if (f.display) r.setProperty("--f-display", fontStack(f.display, "Georgia, serif"));
    if (f.interface) r.setProperty("--f-interface", fontStack(f.interface, "system-ui, sans-serif"));
    if (f.lettering) r.setProperty("--f-lettering", fontStack(f.lettering, "system-ui, sans-serif"));
    Object.entries(ds.radius || {}).forEach(([k, v]) => r.setProperty("--r-" + k, v));
    const b = ds.bubbles || {};
    if (b.textSize) r.setProperty("--b-size", (parseFloat(b.textSize) / 3.6).toFixed(2) + "cqw");
    if (b.nameSize) r.setProperty("--b-name", (parseFloat(b.nameSize) / 3.6).toFixed(2) + "cqw");
    if (b.textWeight) r.setProperty("--b-weight", b.textWeight);
    if (b.shadow) r.setProperty("--b-shadow", b.shadow);
    const fams = [f.display, f.interface, f.lettering].filter(Boolean);
    if (fams.length) {
      const l = document.createElement("link"); l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?" + fams.map(n => "family=" + encodeURIComponent(n).replace(/%20/g, "+") + ":ital,wght@0,400;0,500;0,700;0,800;0,900;1,700").join("&") + "&display=swap";
      document.head.appendChild(l);
    }
    if (app.dataset.page === "create") createPage();
  }
  fetch("design-system.json").then(r => r.ok ? r.json() : null).then(ds => ds && applyDS(ds)).catch(() => { /* opened from disk: CSS defaults match the JSON */ });
  const genreLight = g => { const x = DS && DS.genres && DS.genres[g]; return x ? [x.keyLight, x.shadow] : (GENRE_FALLBACK[g] || GENRE_FALLBACK.Drama); };

  /* ---------- placeholder art (until AI images and video are connected) ---------- */
  let uid = 0;
  const glowGrad = (id, c) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  function windows(x0, y0, cols, rows, w, h, gx, gy, seed) {
    let out = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (((r * 7 + c * 13 + seed) % 5) < 2) out += `<rect ${((r + c + seed) % 3 === 0) ? 'class="light"' : ""} x="${x0 + c * gx}" y="${y0 + r * gy}" width="${w}" height="${h}" fill="#ffcf7a"/>`;
    }
    return out;
  }
  const SCENES = {
    mansion: u => `<defs>${glowGrad("g" + u, "#ffd98a")}</defs><circle class="glow light" cx="45" cy="72" r="42" fill="url(#g${u})"/>
      <rect x="5" y="36" width="11" height="84" fill="#20162e"/><rect x="74" y="36" width="11" height="84" fill="#20162e"/>
      <path class="light" d="M28 110V54a17 17 0 0 1 34 0v56z" fill="#f2b765"/><path d="M45 37v73M28 74h34M28 92h34" stroke="#2b1d3d" stroke-width="1.6"/>
      <rect x="20" y="108" width="50" height="4" fill="#3a2a4f"/><path d="M45 0v10" stroke="#5a4a70" stroke-width=".6"/>
      <g class="light"><circle cx="45" cy="13" r="3" fill="#ffe3a3"/><path d="M37 13h16" stroke="#ffe3a3" stroke-width=".8"/></g><path d="M0 118h90v42H0z" fill="#120c1b"/>`,
    office: u => `<defs>${glowGrad("g" + u, "#ffcf7a")}</defs><rect x="18" y="22" width="54" height="62" fill="#3a5068"/>
      <g fill="#18222e">${Array.from({ length: 10 }, (_, i) => `<rect x="18" y="${24 + i * 6}" width="54" height="2.6"/>`).join("")}</g>
      <path d="M0 112h90v48H0z" fill="#0f151d"/><circle class="light glow" cx="66" cy="92" r="20" fill="url(#g${u})"/>
      <path d="M66 100V86" stroke="#555" stroke-width="1"/><path class="light" d="M60 87h12l-3-7h-6z" fill="#c9a25a"/>
      <rect x="8" y="100" width="74" height="7" rx="1" fill="#3b2a22"/><rect x="12" y="107" width="4" height="32" fill="#2a1d17"/><rect x="74" y="107" width="4" height="32" fill="#2a1d17"/>
      <rect x="30" y="96" width="13" height="3" fill="#e8e2d0" transform="rotate(-6 36 98)"/>`,
    studio: u => `<defs>${glowGrad("g" + u, "#ff4d5e")}</defs><circle class="light glow" cx="45" cy="26" r="26" fill="url(#g${u})"/>
      <rect class="light" x="30" y="20" width="30" height="11" rx="2" fill="#ff4d5e"/>
      <text x="45" y="28" font-size="5.6" text-anchor="middle" fill="#fff" font-weight="800" font-family="Inter, sans-serif">ON AIR</text>
      <g fill="#2a1d30">${Array.from({ length: 7 }, (_, i) => `<rect x="${4 + i * 12}" y="42" width="10" height="56" rx="1"/>`).join("")}</g>
      <path d="M0 112h90v48H0z" fill="#120a16"/><rect x="6" y="100" width="78" height="7" rx="1" fill="#3a2440"/>
      <path d="M45 100V88" stroke="#888" stroke-width="1.2"/><rect x="41" y="74" width="8" height="15" rx="4" fill="#777"/>
      <g class="blink">${[14, 20, 70, 76].map(x => `<circle cx="${x}" cy="104" r="1" fill="#7dffb2"/>`).join("")}</g>`,
    rain: u => `<defs>${glowGrad("g" + u, "#ffd98a")}</defs><path d="M0 58h16V46h14v22h10v70H0z" fill="#0b1420"/>${windows(3, 64, 5, 8, 2.4, 3, 7, 8, 3)}
      <path d="M8 96h40v3H8z" fill="#2c3846"/><rect x="10" y="99" width="1.6" height="30" fill="#2c3846"/><rect x="45" y="99" width="1.6" height="30" fill="#2c3846"/>
      <rect x="64" y="38" width="2.4" height="92" fill="#222c38"/><path d="M58 38h14l-2 4H60z" fill="#2c3846"/>
      <circle class="light glow" cx="65" cy="46" r="24" fill="url(#g${u})"/><path d="M0 128h90v32H0z" fill="#0a1018"/>
      <ellipse class="glow" cx="65" cy="140" rx="13" ry="3" fill="#ffd98a" opacity=".35"/>`,
    city: u => `<circle class="glow" cx="60" cy="74" r="15" fill="#ffd08a" opacity=".85"/>
      <g fill="#1c1026"><rect x="0" y="70" width="16" height="70"/><rect x="15" y="54" width="14" height="86"/><rect x="29" y="80" width="12" height="60"/><rect x="40" y="64" width="16" height="76"/><rect x="56" y="88" width="12" height="52"/><rect x="67" y="58" width="23" height="82"/></g>
      ${windows(2, 76, 2, 6, 2.4, 3, 6, 8, 1)}${windows(17, 60, 2, 8, 2.4, 3, 6, 8, 2)}${windows(42, 70, 2, 7, 2.4, 3, 7, 8, 4)}${windows(70, 64, 3, 7, 2.4, 3, 6, 8, 5)}
      <path d="M0 128h90v32H0z" fill="#140b1c"/><rect class="light" x="8" y="110" width="26" height="6" rx="1" fill="#ffc24b"/>`,
    garden: u => `<defs>${glowGrad("g" + u, "#e8f0ff")}</defs><circle class="glow" cx="66" cy="28" r="20" fill="url(#g${u})"/><circle cx="66" cy="28" r="6" fill="#eef3ff"/>
      <g fill="#0a1612"><circle cx="10" cy="80" r="20"/><circle cx="26" cy="70" r="16"/><circle cx="80" cy="84" r="18"/><circle cx="64" cy="92" r="12"/></g>
      <rect x="0" y="90" width="90" height="70" fill="#0b1411"/><path d="M38 160L44 100h4l10 60z" fill="#22302a"/>`,
    night: u => `${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 37) % 90}" cy="${(i * 23) % 80}" r="${i % 3 ? .4 : .7}" fill="#fff" opacity=".8"/>`).join("")}
      <path d="M0 120Q25 96 50 112T90 104V160H0z" fill="#0d1028"/><path d="M58 108L64 40l6 68z" fill="none" stroke="#3a4170" stroke-width="1"/>
      <path d="M60 90h8M61 74h6M62 58h4" stroke="#3a4170" stroke-width=".8"/><circle class="blink" cx="64" cy="39" r="1.6" fill="#ff4d5e"/>
      <path d="M0 132h90v28H0z" fill="#070916"/>${windows(6, 124, 8, 1, 2, 2, 10, 0, 6)}`
  };
  function figure(color) {
    return `<svg viewBox="0 0 40 90" aria-hidden="true"><g fill="#08060c" stroke="${color}" stroke-width="1.3">
      <path d="M17 28h6v8h-6z" stroke="none"/><ellipse cx="20" cy="17" rx="7" ry="8.6"/><path d="M1 92C1 58 6 38 20 37s19 21 19 55z"/></g>
      <path d="M13.5 12q6.5-7.5 13 0" fill="none" stroke="${color}" stroke-opacity=".6" stroke-width="2.4"/></svg>`;
  }
  const castOf = (s, id) => s.cast.find(c => c.id === id) || { name: "", color: "#ccc" };

  function panelHTML(s, p, opt = {}) {
    const u = ++uid, fx = p.living ? (p.fx || []) : [];
    const lines = p.lines || [];
    const at = id => ((p.chars || []).find(c => c.id === id) || {}).at || "l";
    const [key, shade] = genreLight(s.genre);
    const m = p.media;
    const art = m && m.src
      ? (m.type === "video"
        ? `<video class="media" src="${esc(m.src)}" ${m.poster ? `poster="${esc(m.poster)}"` : ""} muted playsinline autoplay ${m.loop === false ? "" : "loop"}></video>`
        : `<img class="media" src="${esc(m.src)}" alt="">`)
      : `<div class="scene sc-${p.scene}"><div class="layer"><svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(SCENES[p.scene] || SCENES.night)(u)}</svg></div></div>
         <div class="chars">${(p.chars || []).map(c => `<div class="ch ${c.at}">${figure(castOf(s, c.id).color)}</div>`).join("")}</div>`;
    let li = 0;
    return `<div class="panel ${fx.map(f => "fx-" + f).join(" ")} ${opt.cam || ""}" style="--key:${key};--shade:${shade}">
      ${art}<div class="grade"></div>
      ${fx.includes("rain") ? '<div class="rainfx"></div>' : ""}
      ${fx.includes("fireflies") ? `<div class="flies">${[[18, 62], [70, 58], [40, 74], [82, 70], [8, 78], [56, 66]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${-i * 1.1}s"></i>`).join("")}</div>` : ""}
      ${opt.badge && (p.living || (m && m.type === "video")) ? '<span class="livebadge">Living panel</span>' : ""}
      ${opt.text === false ? "" : `<div class="lines">${lines.map((l, k) => l.kind === "end" ? "" : l.kind === "cap"
        ? `<div class="cap" data-li="${k}">${esc(l.text)}</div>`
        : `<div class="bub ${l.kind === "think" ? "think" : ""} at-${at(l.who)}" data-li="${k}"><span class="who" style="color:color-mix(in srgb, ${castOf(s, l.who).color} 55%, #000)">${esc(castOf(s, l.who).name)}</span>${esc(l.text)}</div>`).join("")}</div>
      ${lines.map((l, k) => l.kind === "end" ? `<div class="endline" data-li="${k}">${esc(l.text)}</div>` : "").join("")}`}
    </div>`;
  }
  const poster = s => `<a class="poster" href="#/series/${s.id}">${panelHTML(s, s.episodes[0].panels[0], { text: false })}<span class="ptitle"><span class="tag acc">${esc(s.genre)}</span><b>${esc(s.title)}</b></span></a>`;
  const card = s => `<article class="card">${poster(s)}<div class="meta"><p>${s.episodes.length} episode${s.episodes.length > 1 ? "s" : ""} out · ${esc(s.genre)}</p></div></article>`;
  const fan = () => `<div class="fan">${STYLE_IMAGES.map(src => `<figure class="kb"><img src="${src}" alt=""></figure>`).join("")}<figcaption class="tag live">The Storyloop look · style reference</figcaption></div>`;

  /* ---------- pages ---------- */
  let genre = "All";
  function home() {
    const f = DATA.series[0], prog = get("sl.prog", {});
    const cont = DATA.series.filter(s => prog[s.id]);
    const genres = ["All", ...new Set(DATA.series.map(s => s.genre))];
    const list = DATA.series.filter(s => genre === "All" || s.genre === genre);
    app.innerHTML = `
      <section class="wrap hero">
        <div>
          <span class="tag acc">AI drama series</span>
          <h1>Cinematic dramas you watch in minutes and steer with your vote</h1>
          <p class="lede">Beautiful AI-made micro-dramas with moving art and narration. Binge an episode on your phone, vote on what happens next, or turn your own idea into a series in the Creator Studio.</p>
          <div class="row"><a class="btn pri" href="#/watch/${f.id}/1/watch">▶ Watch ${esc(f.title)}</a><a class="btn ghost" href="#/create">Open Creator Studio</a></div>
        </div>
        ${fan()}
      </section>
      <section class="wrap">
        ${cont.length ? `<h2>Continue watching</h2><div class="grid" style="margin-bottom:36px">${cont.map(card).join("")}</div>` : ""}
        <h2>Series</h2>
        <div class="chips">${genres.map(g => `<button class="chip" type="button" data-genre="${esc(g)}" aria-pressed="${g === genre}">${esc(g)}</button>`).join("")}</div>
        <div class="grid">${list.map(card).join("")}</div>
        <p class="small" style="margin-top:28px">These sample series still use placeholder art. New episodes are generated in the Storyloop style shown above, each with its own original cast.</p>
      </section>
      <footer class="footer">Storyloop is open source · early preview</footer>`;
  }

  function seriesPage(s) {
    const prog = get("sl.prog", {})[s.id] || 0;
    const nextEp = Math.min(prog + 1, s.episodes.length);
    app.innerHTML = `
      <section class="wrap shead">
        ${poster(s)}
        <div>
          <div class="row" style="margin-bottom:10px"><span class="tag acc">${esc(s.genre)}</span><span class="tag">Illustrated + narration</span></div>
          <h1>${esc(s.title)}</h1>
          <p class="lede">${esc(s.logline)}</p>
          <div class="row" style="margin-bottom:28px"><a class="btn pri" href="#/watch/${s.id}/${nextEp}/watch">▶ ${prog && prog < s.episodes.length ? "Continue: episode " + nextEp : "Watch with narration"}</a><a class="btn" href="#/watch/${s.id}/${nextEp}/read">Read at my own pace</a></div>
          <h2>Cast</h2>
          <div class="cast">${s.cast.map(c => `<div class="member"><span class="avatar">${figure(c.color)}</span><div><b>${esc(c.name)}</b><span>${esc(c.role)} · ${esc(c.look)}</span></div></div>`).join("")}</div>
          <h2>Episodes</h2>
          <ol class="eps">
            ${s.episodes.map((e, i) => `<li><a class="ep" href="#/watch/${s.id}/${i + 1}/watch"><span class="num">${i + 1}</span><span class="t"><b>${esc(e.title)}</b><span>${e.panels.length} panels · free</span></span><span>${i < prog ? "✓ Watched" : "▶"}</span></a></li>`).join("")}
            ${(s.upcoming || []).map((t, i) => `<li><div class="ep locked"><span class="num">${s.episodes.length + i + 1}</span><span class="t"><b>${esc(t)}</b><span>Coming soon · unlocks with coins</span></span><span aria-label="Locked">🔒</span></div></li>`).join("")}
          </ol>
        </div>
      </section>`;
  }

  /* ---------- narration ---------- */
  const N = { token: 0, muted: get("sl.muted", false), voices: [], audio: null };
  const canSpeak = "speechSynthesis" in window;
  function loadVoices() { if (!canSpeak) return; const v = speechSynthesis.getVoices(); const en = v.filter(x => /^en/i.test(x.lang)); N.voices = en.length ? en : v; }
  if (canSpeak) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function stopVoice() { N.token++; if (canSpeak) speechSynthesis.cancel(); if (N.audio) { N.audio.pause(); N.audio = null; } }
  function voiceFor(s, l) {
    if (l.kind === "cap" || l.kind === "end" || !l.who) return { voice: N.voices[0], pitch: 1, rate: .95 };
    const i = Math.max(0, s.cast.findIndex(c => c.id === l.who));
    const c = s.cast[i] || {};
    const v = c.voice || {};
    return { voice: N.voices[(i + 1) % Math.max(1, N.voices.length)], pitch: v.pitch ?? [1.15, .8, 1.05, .9][i % 4], rate: v.rate ?? 1 };
  }
  function say(s, l, done) {
    let finished = false;
    const fin = () => { if (!finished) { finished = true; done(); } };
    const text = String(l.text || "").replace(/…/g, "...");
    const est = 900 + text.length * 62;
    if (l.audio) { N.audio = new Audio(l.audio); N.audio.onended = fin; N.audio.onerror = () => setTimeout(fin, est); N.audio.play().catch(() => setTimeout(fin, est)); return; }
    if (N.muted || !canSpeak || !text) { setTimeout(fin, est); return; }
    const u = new SpeechSynthesisUtterance(text);
    const v = voiceFor(s, l);
    if (v.voice) u.voice = v.voice;
    u.pitch = v.pitch; u.rate = v.rate;
    u.onend = fin; u.onerror = ev => (ev && ev.error === "not-allowed") ? setTimeout(fin, est) : fin();
    setTimeout(fin, est * 2 + 3000); /* safety net if the browser never reports the end */
    speechSynthesis.speak(u);
  }
  function narratePanel() {
    if (!V || V.mode !== "watch" || V.paused) return;
    const tok = ++N.token, p = V.ep.panels[V.i], lines = p.lines || [];
    let k = 0;
    const next = () => {
      if (tok !== N.token || !V) return;
      $$("[data-li]", viewer).forEach(e => e.classList.remove("speaking"));
      if (k >= lines.length) { setTimeout(() => { if (tok === N.token && V && !V.paused) go(1); }, lines.length ? 900 : (p.dur || 4) * 1000); return; }
      const idx = k++;
      const el = $(`[data-li="${idx}"]`, viewer); if (el) el.classList.add("speaking");
      setTimeout(() => { if (tok === N.token) say(V.s, lines[idx], next); }, idx === 0 ? 500 : 250);
    };
    next();
  }

  /* ---------- player ---------- */
  let V = null;
  function openPlayer(s, n, mode) {
    const ep = s.episodes[n - 1];
    if (!ep) { location.hash = "#/series/" + s.id; return; }
    stopVoice();
    V = { s, n, ep, i: 0, mode: mode === "read" ? "read" : "watch", paused: false };
    viewer.hidden = false;
    document.body.style.overflow = "hidden";
    drawPlayer();
  }
  function drawPlayer() {
    const { s, n, ep, i, mode } = V;
    const watch = mode === "watch";
    viewer.innerHTML = `
      <button class="side p" type="button" data-go="-1" aria-label="Previous panel">‹</button>
      <div class="stage">
        <div class="vstage-panel">${panelHTML(s, ep.panels[i], { badge: true, cam: i % 2 ? "cam-pan" : "cam-in" })}</div>
        <div class="vbar"><div class="bars">${ep.panels.map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>
          <div class="vtop"><div class="t"><b>${esc(s.title)}</b><span>Episode ${n}: ${esc(ep.title)}</span></div>
            <div class="ctl"><div class="mode" role="group" aria-label="Playback mode"><button type="button" data-mode="watch" aria-pressed="${watch}">Watch</button><button type="button" data-mode="read" aria-pressed="${!watch}">Read</button></div>
            ${watch ? `<button class="ib" type="button" data-pause aria-label="${V.paused ? "Play" : "Pause"}">${V.paused ? "▶" : "❚❚"}</button><button class="ib" type="button" data-mute aria-label="${N.muted ? "Turn narration on" : "Mute narration"}">${N.muted ? "🔇" : "🔊"}</button>` : ""}
            <button class="ib" type="button" data-close aria-label="Close player">✕</button></div></div></div>
        <button class="tz l" type="button" data-go="-1" aria-label="Previous panel"></button>
        <button class="tz r" type="button" data-go="1" aria-label="Next panel"></button>
        ${i === 0 ? `<div class="hint">${watch ? (V.paused ? "Paused · press play" : "Playing with narration · tap to skip") : "Tap the right side to continue"}</div>` : ""}
      </div>
      <button class="side n" type="button" data-go="1" aria-label="Next panel">›</button>`;
    if (watch) narratePanel();
  }
  function endCard() {
    stopVoice();
    const { s, n, ep } = V;
    const prog = get("sl.prog", {}); prog[s.id] = Math.max(prog[s.id] || 0, n); put("sl.prog", prog);
    const key = s.id + ":" + n, mine = get("sl.votes", {})[key];
    const next = s.episodes[n], nextTitle = next ? next.title : (s.upcoming || [])[0];
    const counts = ep.vote.base.map((b, k) => b + (mine === k ? 1 : 0)), total = counts.reduce((a, b) => a + b, 0);
    const pct = k => Math.round(counts[k] / total * 100);
    const end = document.createElement("div");
    end.className = "endcard";
    end.innerHTML = `
      <span class="tag acc" style="align-self:flex-start">End of episode ${n}</span>
      <h2>${esc(ep.vote.q)}</h2>
      <div class="vote">${ep.vote.a.map((a, k) => `<button class="vopt ${mine === k ? "mine" : ""}" type="button" data-vote="${k}"><span class="fill" style="width:${mine == null ? 0 : pct(k)}%"></span><span>${esc(a)}</span>${mine == null ? "" : `<span>${pct(k)}%</span>`}</button>`).join("")}</div>
      <p class="small">${mine == null ? "Readers' votes decide what the AI writes next." : "Thanks for voting. Results include sample votes for now."}</p>
      ${next ? `<a class="btn pri" href="#/watch/${s.id}/${n + 1}/${V.mode}">Next: ${esc(nextTitle)} ▶</a>` : `<button class="btn" type="button" disabled>Episode ${n + 1}${nextTitle ? ": " + esc(nextTitle) : ""}, coming soon</button>`}
      <div class="row"><button class="btn" type="button" data-replay>Watch again</button><a class="btn ghost" href="#/series/${s.id}">Episode list</a></div>`;
    $(".stage", viewer).appendChild(end);
    $("button, a", end).focus();
  }
  function go(d) {
    if (!V || $(".endcard", viewer)) return;
    const j = V.i + d;
    if (j < 0) return;
    stopVoice();
    if (j >= V.ep.panels.length) { endCard(); return; }
    V.i = j; drawPlayer();
  }
  function closePlayer() {
    if (!V) return;
    const id = V.s.id; stopVoice(); V = null;
    viewer.hidden = true; viewer.innerHTML = ""; document.body.style.overflow = "";
    if (location.hash.startsWith("#/watch")) location.hash = "#/series/" + id;
  }
  viewer.addEventListener("click", e => {
    const b = e.target.closest("button, a"); if (!b || !V) return;
    if (b.dataset.go) go(+b.dataset.go);
    else if (b.dataset.mode) { stopVoice(); V.mode = b.dataset.mode; V.paused = false; drawPlayer(); }
    else if (b.hasAttribute("data-pause")) { V.paused = !V.paused; stopVoice(); drawPlayer(); }
    else if (b.hasAttribute("data-mute")) { N.muted = !N.muted; put("sl.muted", N.muted); stopVoice(); drawPlayer(); toast(N.muted ? "Narration off: captions only" : "Narration on"); }
    else if (b.hasAttribute("data-close")) closePlayer();
    else if (b.hasAttribute("data-replay")) { V.i = 0; drawPlayer(); }
    else if (b.dataset.vote) {
      const votes = get("sl.votes", {}); votes[V.s.id + ":" + V.n] = +b.dataset.vote; put("sl.votes", votes);
      $(".endcard", viewer).remove(); endCard();
    }
  });
  let touchX = null;
  viewer.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener("touchend", e => { if (touchX == null) return; const dx = e.changedTouches[0].clientX - touchX; touchX = null; if (Math.abs(dx) > 50) { e.preventDefault(); go(dx < 0 ? 1 : -1); } });
  document.addEventListener("keydown", e => {
    if (!V) return;
    if (e.key === "Escape") closePlayer();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === " " && V.mode === "watch" && e.target.tagName !== "BUTTON") { e.preventDefault(); V.paused = !V.paused; stopVoice(); drawPlayer(); }
  });

  /* ---------- Creator Studio ---------- */
  const C = { step: 1, ideas: "", genre: "Drama", format: "Both", panels: "Mix of both", narration: "On", eps: "10", made: false };
  function buildPrompt(s, p) {
    if (!DS || !DS.promptTemplate) return "";
    const chars = (p.chars || []).map(c => castOf(s, c.id));
    const character = chars.length ? chars.map(c => `${c.name} (${c.look})`).join(" and ") : "the setting itself (no people)";
    let t = DS.promptTemplate.replace("[CHARACTER]", character).replace("[ACTION]", p.action || "the moment in this panel").replace("[SET]", p.set || "the scene's location").replace("[SHOT]", p.shot || "a cinematic shot");
    const g = DS.genres && DS.genres[s.genre];
    if (g) t += `\n\nGenre lighting (${s.genre}): key light ${g.keyLight}, shadows ${g.shadow}. ${g.mood}`;
    if (p.living) t += `\n\nLiving panel motion: ${p.motion || "subtle seamless 3-second loop"}.`;
    return t;
  }
  function createPage() {
    const ex = DATA.series[0];
    const ideas = C.ideas.split("\n").map(t => t.trim()).filter(Boolean);
    const genres = DS && DS.genres ? Object.keys(DS.genres) : Object.keys(GENRE_FALLBACK);
    const seg = (key, opts) => `<div class="seg" data-seg="${key}">${opts.map(([v, sub]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${C[key] === v}">${esc(v)}${sub ? `<small>${esc(sub)}</small>` : ""}</button>`).join("")}</div>`;
    const stepBtn = (n, t) => `<button class="step" type="button" data-step="${n}" ${C.step === n ? 'aria-current="step"' : ""} ${n > 1 && !C.made ? "disabled" : ""}><i>${n}</i>${t}</button>`;
    let body = "";
    if (C.step === 1) body = `
      <form class="form" id="ideaForm">
        <div><label for="ideas">Your story idea</label>
          <textarea id="ideas" placeholder="A housemaid finds a birth certificate that could split a billionaire family in two.">${esc(C.ideas)}</textarea>
          <p class="small">Got more than one idea? Put each on its own line and Storyloop starts a series for each.</p></div>
        <div><label for="genre">Genre</label><select id="genre">${genres.map(g => `<option ${g === C.genre ? "selected" : ""}>${esc(g)}</option>`).join("")}</select>
          ${DS && DS.genres && DS.genres[C.genre] ? `<p class="small">${esc(DS.genres[C.genre].mood)}</p>` : ""}</div>
        <div><span class="lbl">Look</span><div class="lookrow">${STYLE_IMAGES.map(src => `<img src="${src}" alt="">`).join("")}<div><b>Cinematic Expressive Realism</b><p class="small" style="margin:2px 0 0">Every story is made in Storyloop's signature style, with its own original cast.</p></div></div></div>
        <div><span class="lbl">Format</span>${seg("format", [["Illustrated", "Panels you tap through"], ["Animated", "Short moving scenes"], ["Both", "Panels plus animated key scenes"]])}</div>
        ${C.format !== "Animated" ? `<div><span class="lbl">Panels</span>${seg("panels", [["Still"], ["Living", "Gentle looping motion"], ["Mix of both"]])}</div>` : ""}
        <div><span class="lbl">Narration</span>${seg("narration", [["On", "Narrator and character voices"], ["Off", "Captions only"]])}</div>
        <div><label for="eps">How many episodes?</label><select id="eps">${["5", "10", "20", "30"].map(x => `<option ${x === C.eps ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        <div><button class="btn pri" type="submit">Create my series</button></div>
      </form>`;
    else {
      const notice = `<div class="notice"><b>The AI isn't switched on yet.</b> That's the next build step. Below is an example of what you'll get back${ideas.length ? ` for ${ideas.length > 1 ? "your ideas" : "your idea"}: ${ideas.map(i => `“${esc(i)}”`).join(", ")}` : ""}.</div>`;
      if (C.step === 2) body = notice + `<h2>Your cast</h2><p class="lede">Storyloop creates each character automatically and locks their look, so they stay the same in every panel, episode and animated scene. You can tweak anything.</p>
        <div class="cast">${ex.cast.map(c => `<div class="member"><span class="avatar">${figure(c.color)}</span><div><b>${esc(c.name)}</b><span>${esc(c.role)} · ${esc(c.look)}</span></div></div>`).join("")}</div>
        <button class="btn pri" type="button" data-step="3">Looks good: plan the series</button>`;
      if (C.step === 3) body = notice + `<h2>Series plan: ${esc(C.eps)} episodes</h2><p class="lede">Every episode ends on a hook and a reader vote. Edit any line before the art is made.</p>
        <ol class="plan">${[...ex.episodes.map(e => e.title), ...ex.upcoming].map((t, i) => `<li><b>Episode ${i + 1}: ${esc(t)}</b></li>`).join("")}<li class="small">…and ${Math.max(0, +C.eps - ex.episodes.length - ex.upcoming.length)} more</li></ol>
        <div class="row" style="margin-top:20px"><button class="btn pri" type="button" data-step="4">Make episode 1</button></div>`;
      if (C.step === 4) body = notice + `<h2>Episode 1: ${esc(ex.episodes[0].title)}</h2>
        <p class="lede">${esc(C.format === "Both" ? "Illustrated panels with animated key scenes" : C.format)} · narration ${esc(C.narration.toLowerCase())}. Each panel shows the exact instructions Storyloop sends to the image AI.</p>
        <div class="strip">${ex.episodes[0].panels.map((p, i) => { const pr = buildPrompt(ex, p); return `<div class="cell">${panelHTML(ex, p)}<p>Panel ${i + 1}${p.living ? " · living" : ""}</p>${pr ? `<details class="prompt"><summary>AI prompt</summary><pre>${esc(pr)}</pre></details>` : ""}</div>`; }).join("")}</div>
        ${DS && DS.negativePrompt ? `<details class="prompt" style="max-width:760px"><summary>Things the AI is told to avoid</summary><pre>${esc(DS.negativePrompt)}</pre></details>` : ""}
        <div class="row" style="margin-top:20px"><a class="btn pri" href="#/watch/${ex.id}/1/watch">▶ Watch it with narration</a><button class="btn" type="button" disabled>Redo a panel</button><button class="btn" type="button" disabled>Publish</button></div>`;
    }
    app.innerHTML = `<section class="wrap">
      <div class="row" style="margin-bottom:8px"><span class="tag acc">Creator Studio</span><span class="small">Part of the Creator plan · free during the preview</span></div>
      <h1>Turn an idea into a series</h1>
      <p class="lede">Type a prompt or a few. Storyloop builds the cast, plans the episodes and makes each one, as illustrated panels, animated scenes or both, with narration.</p>
      <div class="steps">${stepBtn(1, "Idea")}${stepBtn(2, "Cast")}${stepBtn(3, "Series plan")}${stepBtn(4, "Episode 1")}</div>
      ${body}</section>`;
  }
  app.addEventListener("click", e => {
    const g = e.target.closest("[data-genre]");
    if (g) { genre = g.dataset.genre; home(); return; }
    const st = e.target.closest("[data-step]");
    if (st && !st.disabled) { C.step = +st.dataset.step; createPage(); window.scrollTo(0, 0); return; }
    const sb = e.target.closest("[data-seg] [data-v]");
    if (sb) { C[sb.closest("[data-seg]").dataset.seg] = sb.dataset.v; createPage(); }
  });
  app.addEventListener("input", e => {
    if (e.target.id === "ideas") C.ideas = e.target.value;
    if (e.target.id === "eps") C.eps = e.target.value;
    if (e.target.id === "genre") { C.genre = e.target.value; createPage(); }
  });
  app.addEventListener("submit", e => {
    if (e.target.id !== "ideaForm") return;
    e.preventDefault();
    if (!C.ideas.trim()) { toast("Type your story idea first"); $("#ideas").focus(); return; }
    C.made = true; C.step = 2; createPage(); window.scrollTo(0, 0);
  });

  /* ---------- router ---------- */
  function route() {
    const [page, id, n, mode] = (location.hash.replace(/^#\/?/, "") || "").split("/");
    $$("[data-nav]").forEach(a => a.setAttribute("aria-current", (a.dataset.nav === (page === "create" ? "create" : "home")) ? "page" : "false"));
    if (page === "watch" && findSeries(id)) {
      const s = findSeries(id);
      if (app.dataset.page !== "series:" + id) { seriesPage(s); app.dataset.page = "series:" + id; }
      openPlayer(s, Math.max(1, parseInt(n, 10) || 1), mode);
      return;
    }
    if (V) { stopVoice(); V = null; viewer.hidden = true; viewer.innerHTML = ""; document.body.style.overflow = ""; }
    if (page === "series" && findSeries(id)) { seriesPage(findSeries(id)); app.dataset.page = "series:" + id; }
    else if (page === "create") { app.dataset.page = "create"; createPage(); }
    else { home(); app.dataset.page = "home"; }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
