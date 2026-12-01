/* Storyloop front end. No build step: plain JavaScript, works on any static host. */
(function () {
  const DATA = window.STORYLOOP_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = $("#app"), viewer = $("#viewer");
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: fine */ } };
  const findSeries = id => DATA.series.find(s => s.id === id);
  let toastT;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3000); }

  /* ---------- art: scenes drawn as simple shapes (placeholders for AI art) ---------- */
  let uid = 0;
  const glowGrad = (id, c) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  function windows(x0, y0, cols, rows, w, h, gx, gy, seed) {
    let out = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = ((r * 7 + c * 13 + seed) % 5) < 2;
      if (on) out += `<rect ${((r + c + seed) % 3 === 0) ? 'class="light"' : ""} x="${x0 + c * gx}" y="${y0 + r * gy}" width="${w}" height="${h}" fill="#ffcf7a"/>`;
    }
    return out;
  }
  const SCENES = {
    mansion: u => `<defs>${glowGrad("g" + u, "#ffd98a")}</defs>
      <circle class="glow light" cx="45" cy="72" r="42" fill="url(#g${u})"/>
      <rect x="5" y="36" width="11" height="84" fill="#20162e"/><rect x="74" y="36" width="11" height="84" fill="#20162e"/>
      <path class="light" d="M28 110V54a17 17 0 0 1 34 0v56z" fill="#f2b765"/>
      <path d="M45 37v73M28 74h34M28 92h34" stroke="#2b1d3d" stroke-width="1.6"/>
      <rect x="20" y="108" width="50" height="4" fill="#3a2a4f"/>
      <path d="M45 0v10" stroke="#5a4a70" stroke-width=".6"/>
      <g class="light"><circle cx="45" cy="13" r="3" fill="#ffe3a3"/><path d="M37 13h16" stroke="#ffe3a3" stroke-width=".8"/></g>
      <path d="M0 118h90v42H0z" fill="#120c1b"/>`,
    office: u => `<defs>${glowGrad("g" + u, "#ffcf7a")}</defs>
      <rect x="18" y="22" width="54" height="62" fill="#3a5068"/>
      <g fill="#18222e">${Array.from({ length: 10 }, (_, i) => `<rect x="18" y="${24 + i * 6}" width="54" height="2.6"/>`).join("")}</g>
      <path d="M0 112h90v48H0z" fill="#0f151d"/>
      <circle class="light glow" cx="66" cy="92" r="20" fill="url(#g${u})"/>
      <path d="M66 100V86" stroke="#555" stroke-width="1"/><path class="light" d="M60 87h12l-3-7h-6z" fill="#c9a25a"/>
      <rect x="8" y="100" width="74" height="7" rx="1" fill="#3b2a22"/>
      <rect x="12" y="107" width="4" height="32" fill="#2a1d17"/><rect x="74" y="107" width="4" height="32" fill="#2a1d17"/>
      <rect x="30" y="96" width="13" height="3" fill="#e8e2d0" transform="rotate(-6 36 98)"/>`,
    studio: u => `<defs>${glowGrad("g" + u, "#ff4d5e")}</defs>
      <circle class="light glow" cx="45" cy="26" r="26" fill="url(#g${u})"/>
      <rect class="light" x="30" y="20" width="30" height="11" rx="2" fill="#ff4d5e"/>
      <text x="45" y="28" font-size="5.6" text-anchor="middle" fill="#fff" font-weight="800" font-family="Inter, sans-serif">ON AIR</text>
      <g fill="#2a1d30">${Array.from({ length: 7 }, (_, i) => `<rect x="${4 + i * 12}" y="42" width="10" height="56" rx="1"/>`).join("")}</g>
      <path d="M0 112h90v48H0z" fill="#120a16"/>
      <rect x="6" y="100" width="78" height="7" rx="1" fill="#3a2440"/>
      <path d="M45 100V88" stroke="#888" stroke-width="1.2"/><rect x="41" y="74" width="8" height="15" rx="4" fill="#777"/>
      <g class="blink">${[14, 20, 70, 76].map(x => `<circle cx="${x}" cy="104" r="1" fill="#7dffb2"/>`).join("")}</g>`,
    rain: u => `<defs>${glowGrad("g" + u, "#ffd98a")}</defs>
      <path d="M0 58h16V46h14v22h10v70H0z" fill="#0b1420"/>
      ${windows(3, 64, 5, 8, 2.4, 3, 7, 8, 3)}
      <path d="M8 96h40v3H8z" fill="#2c3846"/><rect x="10" y="99" width="1.6" height="30" fill="#2c3846"/><rect x="45" y="99" width="1.6" height="30" fill="#2c3846"/>
      <rect x="64" y="38" width="2.4" height="92" fill="#222c38"/><path d="M58 38h14l-2 4H60z" fill="#2c3846"/>
      <circle class="light glow" cx="65" cy="46" r="24" fill="url(#g${u})"/>
      <path d="M0 128h90v32H0z" fill="#0a1018"/>
      <ellipse class="glow" cx="65" cy="140" rx="13" ry="3" fill="#ffd98a" opacity=".35"/>`,
    city: u => `<circle class="glow" cx="60" cy="74" r="15" fill="#ffd08a" opacity=".85"/>
      <g fill="#1c1026"><rect x="0" y="70" width="16" height="70"/><rect x="15" y="54" width="14" height="86"/><rect x="29" y="80" width="12" height="60"/><rect x="40" y="64" width="16" height="76"/><rect x="56" y="88" width="12" height="52"/><rect x="67" y="58" width="23" height="82"/></g>
      ${windows(2, 76, 2, 6, 2.4, 3, 6, 8, 1)}${windows(17, 60, 2, 8, 2.4, 3, 6, 8, 2)}${windows(42, 70, 2, 7, 2.4, 3, 7, 8, 4)}${windows(70, 64, 3, 7, 2.4, 3, 6, 8, 5)}
      <path d="M0 128h90v32H0z" fill="#140b1c"/>
      <rect class="light" x="8" y="110" width="26" height="6" rx="1" fill="#ffc24b"/>`,
    garden: u => `<defs>${glowGrad("g" + u, "#e8f0ff")}</defs>
      <circle class="glow" cx="66" cy="28" r="20" fill="url(#g${u})"/><circle cx="66" cy="28" r="6" fill="#eef3ff"/>
      <g fill="#0a1612"><circle cx="10" cy="80" r="20"/><circle cx="26" cy="70" r="16"/><circle cx="80" cy="84" r="18"/><circle cx="64" cy="92" r="12"/></g>
      <rect x="0" y="90" width="90" height="70" fill="#0b1411"/>
      <path d="M38 160L44 100h4l10 60z" fill="#22302a"/>`,
    night: u => `${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 37) % 90}" cy="${(i * 23) % 80}" r="${i % 3 ? .4 : .7}" fill="#fff" opacity=".8"/>`).join("")}
      <path d="M0 120Q25 96 50 112T90 104V160H0z" fill="#0d1028"/>
      <path d="M58 108L64 40l6 68z" fill="none" stroke="#3a4170" stroke-width="1"/><path d="M60 90h8M61 74h6M62 58h4" stroke="#3a4170" stroke-width=".8"/>
      <circle class="blink" cx="64" cy="39" r="1.6" fill="#ff4d5e"/>
      <path d="M0 132h90v28H0z" fill="#070916"/>
      ${windows(6, 124, 8, 1, 2, 2, 10, 0, 6)}`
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
    const at = id => (p.chars.find(c => c.id === id) || {}).at || "l";
    return `<div class="panel ${fx.map(f => "fx-" + f).join(" ")}">
      <div class="scene sc-${p.scene}"><div class="layer"><svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(SCENES[p.scene] || SCENES.night)(u)}</svg></div></div>
      ${fx.includes("rain") ? '<div class="rainfx"></div>' : ""}
      ${fx.includes("fireflies") ? `<div class="flies">${[[18, 62], [70, 58], [40, 74], [82, 70], [8, 78], [56, 66]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${-i * 1.1}s"></i>`).join("")}</div>` : ""}
      <div class="chars">${p.chars.map(c => `<div class="ch ${c.at}">${figure(castOf(s, c.id).color)}</div>`).join("")}</div>
      ${opt.badge && p.living ? '<span class="livebadge">Living panel</span>' : ""}
      ${opt.text === false ? "" : `<div class="lines">${lines.filter(l => l.kind !== "end").map(l => l.kind === "cap"
        ? `<div class="cap">${esc(l.text)}</div>`
        : `<div class="bub ${l.kind === "think" ? "think" : ""} at-${at(l.who)}"><span class="who" style="color:color-mix(in srgb, ${castOf(s, l.who).color} 55%, #000)">${esc(castOf(s, l.who).name)}</span>${esc(l.text)}</div>`).join("")}</div>
      ${lines.filter(l => l.kind === "end").map(l => `<div class="endline">${esc(l.text)}</div>`).join("")}`}
    </div>`;
  }
  const poster = (s, cls = "") => `<a class="poster ${cls}" href="#/series/${s.id}">${panelHTML(s, s.episodes[0].panels[0], { text: false })}<span class="ptitle"><span class="tag acc">${esc(s.genre)}</span><b>${esc(s.title)}</b></span></a>`;

  /* ---------- pages ---------- */
  let genre = "All";
  function home() {
    const f = DATA.series[0];
    const prog = get("sl.prog", {});
    const cont = DATA.series.filter(s => prog[s.id]);
    const genres = ["All", ...new Set(DATA.series.map(s => s.genre))];
    const list = DATA.series.filter(s => genre === "All" || s.genre === genre);
    app.innerHTML = `
      <section class="wrap hero">
        <div>
          <span class="tag acc">New series</span>
          <h1>${esc(f.title)}</h1>
          <p class="lede">${esc(f.logline)} Vertical drama comics with living panels: tap through an episode in two minutes, then vote on what happens next.</p>
          <div class="row"><a class="btn pri" href="#/watch/${f.id}/1">▶ Watch episode 1</a><a class="btn" href="#/create">Turn your idea into a series</a></div>
        </div>
        ${poster(f)}
      </section>
      <section class="wrap">
        ${cont.length ? `<h2>Continue watching</h2><div class="grid" style="margin-bottom:36px">${cont.map(card).join("")}</div>` : ""}
        <h2>All series</h2>
        <div class="chips">${genres.map(g => `<button class="chip" type="button" data-genre="${esc(g)}" aria-pressed="${g === genre}">${esc(g)}</button>`).join("")}</div>
        <div class="grid">${list.map(card).join("")}</div>
        <p class="small" style="margin-top:28px">Sample series with placeholder art. The real art will be generated by AI.</p>
      </section>
      <footer class="footer">Storyloop is open source. Early preview.</footer>`;
  }
  const card = s => `<article class="card">${poster(s)}<div class="meta"><p>${s.episodes.length} episode${s.episodes.length > 1 ? "s" : ""} out · ${esc(s.style)} style</p></div></article>`;

  function seriesPage(s) {
    const prog = get("sl.prog", {})[s.id] || 0;
    app.innerHTML = `
      <section class="wrap shead">
        ${poster(s)}
        <div>
          <div class="row" style="margin-bottom:10px"><span class="tag acc">${esc(s.genre)}</span><span class="tag">${esc(s.style)} style</span></div>
          <h1>${esc(s.title)}</h1>
          <p class="lede">${esc(s.logline)}</p>
          <div class="row" style="margin-bottom:28px"><a class="btn pri" href="#/watch/${s.id}/${Math.min(prog + 1, s.episodes.length)}">▶ ${prog ? (prog >= s.episodes.length ? "Watch again" : "Continue: episode " + (prog + 1)) : "Start watching"}</a><a class="btn" href="#/">Back to all series</a></div>
          <h2>Cast</h2>
          <div class="cast">${s.cast.map(c => `<div class="member"><span class="avatar">${figure(c.color)}</span><div><b>${esc(c.name)}</b><span>${esc(c.role)} · ${esc(c.look)}</span></div></div>`).join("")}</div>
          <h2>Episodes</h2>
          <ol class="eps">
            ${s.episodes.map((e, i) => `<li><a class="ep" href="#/watch/${s.id}/${i + 1}"><span class="num">${i + 1}</span><span class="t"><b>${esc(e.title)}</b><span>${e.panels.length} panels · free</span></span><span>${i < prog ? "✓ Watched" : "▶"}</span></a></li>`).join("")}
            ${(s.upcoming || []).map((t, i) => `<li><div class="ep locked"><span class="num">${s.episodes.length + i + 1}</span><span class="t"><b>${esc(t)}</b><span>Coming soon · will unlock with coins</span></span><span aria-label="Locked">🔒</span></div></li>`).join("")}
          </ol>
        </div>
      </section>`;
  }

  /* ---------- player ---------- */
  let V = null;
  function openPlayer(s, n) {
    const ep = s.episodes[n - 1];
    if (!ep) { location.hash = "#/series/" + s.id; return; }
    V = { s, n, ep, i: 0 };
    viewer.hidden = false;
    document.body.style.overflow = "hidden";
    drawPlayer();
  }
  function drawPlayer() {
    const { s, n, ep, i } = V;
    viewer.innerHTML = `
      <button class="side p" type="button" data-go="-1" aria-label="Previous panel">‹</button>
      <div class="stage">
        <div class="vstage-panel">${panelHTML(s, ep.panels[i], { badge: true })}</div>
        <div class="vbar"><div class="bars">${ep.panels.map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>
          <div class="vtop"><div class="t"><b>${esc(s.title)}</b><span>Episode ${n}: ${esc(ep.title)}</span></div><button class="ib" type="button" data-close aria-label="Close player">✕</button></div></div>
        <button class="tz l" type="button" data-go="-1" aria-label="Previous panel"></button>
        <button class="tz r" type="button" data-go="1" aria-label="Next panel"></button>
        ${i === 0 ? '<div class="hint">Tap the right side to continue</div>' : ""}
      </div>
      <button class="side n" type="button" data-go="1" aria-label="Next panel">›</button>`;
    $("[data-close]", viewer).focus({ preventScroll: true });
  }
  function endCard() {
    const { s, n, ep } = V;
    const prog = get("sl.prog", {}); prog[s.id] = Math.max(prog[s.id] || 0, n); put("sl.prog", prog);
    const key = s.id + ":" + n, votes = get("sl.votes", {}), mine = votes[key];
    const next = s.episodes[n];
    const nextTitle = next ? next.title : (s.upcoming || [])[0];
    const counts = ep.vote.base.map((b, k) => b + (mine === k ? 1 : 0)), total = counts.reduce((a, b) => a + b, 0);
    const end = document.createElement("div");
    end.className = "endcard";
    end.innerHTML = `
      <span class="tag acc" style="align-self:flex-start">End of episode ${n}</span>
      <h2>${esc(ep.vote.q)}</h2>
      <div class="vote">${ep.vote.a.map((a, k) => `<button class="vopt ${mine === k ? "mine" : ""}" type="button" data-vote="${k}">
        <span class="fill" style="width:${mine == null ? 0 : Math.round(counts[k] / total * 100)}%"></span><span>${esc(a)}</span>${mine == null ? "" : `<span>${Math.round(counts[k] / total * 100)}%</span>`}</button>`).join("")}</div>
      <p class="small">${mine == null ? "Readers' votes will decide what the AI writes next." : "Thanks for voting. Results include sample votes for now."}</p>
      ${next ? `<a class="btn pri" href="#/watch/${s.id}/${n + 1}">Next: ${esc(nextTitle)} ▶</a>`
        : `<button class="btn" type="button" disabled>Episode ${n + 1}${nextTitle ? ": " + esc(nextTitle) : ""}, coming soon</button>`}
      <div class="row"><button class="btn" type="button" data-replay>Watch again</button><a class="btn" href="#/series/${s.id}">Episode list</a></div>`;
    $(".stage", viewer).appendChild(end);
    $("button, a", end).focus();
  }
  function go(d) {
    if (!V || $(".endcard", viewer)) return;
    const j = V.i + d;
    if (j < 0) return;
    if (j >= V.ep.panels.length) { endCard(); return; }
    V.i = j; drawPlayer();
  }
  function closePlayer() {
    if (!V) return;
    const id = V.s.id; V = null;
    viewer.hidden = true; viewer.innerHTML = ""; document.body.style.overflow = "";
    if (location.hash.startsWith("#/watch")) location.hash = "#/series/" + id;
  }
  viewer.addEventListener("click", e => {
    const b = e.target.closest("button, a"); if (!b) return;
    if (b.dataset.go) go(+b.dataset.go);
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
  });

  /* ---------- create (the AI flow, shown with an example until AI is connected) ---------- */
  const C = { step: 1, ideas: "", genre: "Drama", style: "Painted", panels: "Mix of both", eps: "10", made: false };
  const STYLES = ["Painted", "Manga", "Noir", "Webtoon"], PANELS = ["Still", "Living", "Mix of both"];
  function createPage() {
    const ex = DATA.series[0];
    const ideas = C.ideas.split("\n").map(t => t.trim()).filter(Boolean);
    const stepBtn = (n, t) => `<button class="step" type="button" data-step="${n}" ${C.step === n ? 'aria-current="step"' : ""} ${n > 1 && !C.made ? "disabled" : ""}><i>${n}</i>${t}</button>`;
    let body = "";
    if (C.step === 1) body = `
      <form class="form" id="ideaForm">
        <div><label for="ideas">Your story idea</label>
          <textarea id="ideas" placeholder="A housemaid finds a birth certificate that could split a billionaire family in two.">${esc(C.ideas)}</textarea>
          <p class="small">Got more than one idea? Put each on its own line and Storyloop will start a series for each.</p></div>
        <div><label for="genre">Genre</label><select id="genre">${["Drama", "Romance", "Mystery", "Thriller", "Fantasy", "Comedy"].map(g => `<option ${g === C.genre ? "selected" : ""}>${g}</option>`).join("")}</select></div>
        <div><span class="lbl">Art style</span><div class="seg" data-seg="style">${STYLES.map(x => `<button type="button" data-v="${x}" aria-pressed="${x === C.style}">${x}</button>`).join("")}</div></div>
        <div><span class="lbl">Panels</span><div class="seg" data-seg="panels">${PANELS.map(x => `<button type="button" data-v="${x}" aria-pressed="${x === C.panels}">${x}</button>`).join("")}</div>
          <p class="small">Still panels are like a comic. Living panels move gently, with things like rain, flickering light or drifting camera.</p></div>
        <div><label for="eps">How many episodes?</label><select id="eps">${["5", "10", "20", "30"].map(x => `<option ${x === C.eps ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        <div><button class="btn pri" type="submit">Create my series</button></div>
      </form>`;
    else {
      const notice = `<div class="notice"><b>Storyloop's AI isn't switched on yet.</b> That's the next build step. Below is an example of what you'll get back${ideas.length ? `. Your idea${ideas.length > 1 ? "s" : ""}: ${ideas.map(i => `“${esc(i)}”`).join(", ")}` : ""}.</div>`;
      if (C.step === 2) body = notice + `<h2>Your cast</h2><p class="lede">The AI creates each character once, with a reference look, so they stay the same in every panel and episode.</p>
        <div class="cast">${ex.cast.map(c => `<div class="member"><span class="avatar">${figure(c.color)}</span><div><b>${esc(c.name)}</b><span>${esc(c.role)} · ${esc(c.look)}</span></div></div>`).join("")}</div>
        <button class="btn pri" type="button" data-step="3">Looks good: plan the series</button>`;
      if (C.step === 3) body = notice + `<h2>Series plan: ${C.eps} episodes</h2><p class="lede">Every episode ends on a hook. You can edit any line before the panels are made.</p>
        <ol class="plan">${[...ex.episodes.map(e => e.title), ...ex.upcoming].map((t, i) => `<li><b>Episode ${i + 1}: ${esc(t)}</b></li>`).join("")}<li class="muted">…and ${Math.max(0, +C.eps - ex.episodes.length - ex.upcoming.length)} more</li></ol>
        <div class="row" style="margin-top:20px"><button class="btn pri" type="button" data-step="4">Make episode 1</button></div>`;
      if (C.step === 4) body = notice + `<h2>Episode 1: ${esc(ex.episodes[0].title)}</h2><p class="lede">${C.style} style · ${C.panels.toLowerCase()} panels. Swipe through, change any line, or ask the AI to redo a single panel.</p>
        <div class="strip">${ex.episodes[0].panels.map((p, i) => `<div class="cell">${panelHTML(ex, p)}<p>Panel ${i + 1}${p.living ? " · living" : ""}</p></div>`).join("")}</div>
        <div class="row" style="margin-top:20px"><a class="btn pri" href="#/watch/${ex.id}/1">▶ Watch it full screen</a><button class="btn" type="button" disabled>Redo a panel (with AI)</button><button class="btn" type="button" disabled>Publish (with AI)</button></div>`;
    }
    app.innerHTML = `<section class="wrap">
      <h1>Turn an idea into a series</h1>
      <p class="lede">Type a prompt or a few of them. Storyloop builds the cast, plans the episodes, and makes each one panel by panel.</p>
      <div class="steps">${stepBtn(1, "Idea")}${stepBtn(2, "Cast")}${stepBtn(3, "Series plan")}${stepBtn(4, "Episode 1")}</div>
      ${body}</section>`;
  }
  app.addEventListener("click", e => {
    const g = e.target.closest("[data-genre]");
    if (g) { genre = g.dataset.genre; home(); return; }
    const st = e.target.closest("[data-step]");
    if (st && !st.disabled) { C.step = +st.dataset.step; createPage(); window.scrollTo(0, 0); return; }
    const sb = e.target.closest("[data-seg] [data-v]");
    if (sb) { C[sb.closest("[data-seg]").dataset.seg] = sb.dataset.v; C.ideas = ($("#ideas") || {}).value ?? C.ideas; createPage(); }
  });
  app.addEventListener("input", e => {
    if (e.target.id === "ideas") C.ideas = e.target.value;
    if (e.target.id === "genre") C.genre = e.target.value;
    if (e.target.id === "eps") C.eps = e.target.value;
  });
  app.addEventListener("submit", e => {
    if (e.target.id !== "ideaForm") return;
    e.preventDefault();
    if (!C.ideas.trim()) { toast("Type your story idea first"); $("#ideas").focus(); return; }
    C.made = true; C.step = 2; createPage(); window.scrollTo(0, 0);
  });

  /* ---------- router ---------- */
  function route() {
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/");
    const [page, id, n] = parts;
    $$("[data-nav]").forEach(a => a.setAttribute("aria-current", (a.dataset.nav === (page === "create" ? "create" : "home")) ? "page" : "false"));
    if (page === "watch" && findSeries(id)) {
      const s = findSeries(id);
      if (app.dataset.page !== "series:" + id) { seriesPage(s); app.dataset.page = "series:" + id; }
      openPlayer(s, Math.max(1, parseInt(n, 10) || 1));
      return;
    }
    if (V) { V = null; viewer.hidden = true; viewer.innerHTML = ""; document.body.style.overflow = ""; }
    if (page === "series" && findSeries(id)) { seriesPage(findSeries(id)); app.dataset.page = "series:" + id; }
    else if (page === "create") { createPage(); app.dataset.page = "create"; }
    else { home(); app.dataset.page = "home"; }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
