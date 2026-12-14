(() => {
  const $app = document.getElementById("app");
  const KEY = "jalankorea.v2";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const S = Object.assign({ lang: "en", level: null, time: null, onboarded: false, done: {}, xp: 0, streak: 0, lastDay: null, course: null }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const t = k => (T[S.lang] || T.en)[k];
  const L = o => (o && typeof o === "object") ? (o[S.lang] || o.en) : o;
  const img = n => `/img/${n}.webp`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // "English|Indonesia" option text -> current language
  const opt = s => { const m = String(s).match(/^(.*?)\s*\((.*)\|(.*)\)$/); if (m) return `${m[1]} <small>${S.lang === "id" ? m[3] : m[2]}</small>`; const p = String(s).split("|"); return p.length > 1 ? (S.lang === "id" ? p[1] : p[0]) : s; };

  const allNodes = c => (c.units || []).flatMap(u => u.nodes);
  const courseById = id => COURSES.find(c => c.id === id);
  const findNode = id => { for (const c of COURSES) for (const u of c.units || []) for (const n of u.nodes) if (n.id === id) return { c, u, n }; };
  const nextNode = c => allNodes(c).find(n => !S.done[n.id]);
  const isOpen = (c, n) => { const ns = allNodes(c); const i = ns.indexOf(n); return n.qs.length > 0 && ns.slice(0, i).every(p => S.done[p.id] || !p.qs.length); };
  const defaultCourse = () => S.course || (S.level >= 2 ? "read" : "hangul");

  function toast(msg) { const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 2000); }
  function speak(text) {
    try {
      if (!("speechSynthesis" in window)) return toast("🔇");
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = "ko-KR"; u.rate = .8;
      const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith("ko")); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch {}
  }
  function go(hash) { location.hash = hash; }
  function render(html) { $app.innerHTML = `<div class="screen">${html}</div>`; window.scrollTo(0, 0); }
  const langBtn = () => `<button class="lang" data-act="lang">🌐 ${t("lang")}</button>`;

  /* ---------- onboarding ---------- */
  function welcome() {
    render(`
      <div class="top"><div class="grow"></div>${langBtn()}</div>
      <div class="grow center" style="display:flex;flex-direction:column;justify-content:center">
        <img src="${img("guide_journey")}" alt="" style="width:240px;margin:0 auto" class="bob">
        <h1>Jalan Korea</h1>
        <p class="muted" style="white-space:pre-line;font-weight:700">${esc(t("tagline"))}</p>
      </div>
      <button class="btn mint" data-go="#ob/lang">${t("start")}</button>`);
  }
  function obStep(step, html, canGo, nextHash) {
    const pct = { lang: 25, level: 50, time: 75 }[step];
    render(`
      <div class="top"><button class="back" data-back aria-label="Back">‹</button><div class="bar"><i style="width:${pct}%"></i></div></div>
      ${html}
      <div class="footer"><button class="btn" data-go="${nextHash}" ${canGo ? "" : "disabled"}>${t("cont")}</button></div>`);
  }
  function obLang() {
    obStep("lang", `
      <div class="guide"><img src="${img("guide_teacher")}" alt=""><div class="bubble">${t("q_lang")}</div></div>
      ${[["en", "🇬🇧 English"], ["id", "🇮🇩 Bahasa Indonesia"]].map(([k, l]) => `<button class="opt row-opt ${S.lang === k ? "sel" : ""}" data-set="lang" data-v="${k}"><b>${l}</b></button>`).join("")}`,
      true, "#ob/level");
  }
  function obLevel() {
    const ims = ["level1", "level2", "level3", "level4"];
    obStep("level", `
      <div class="guide"><img src="${img("guide_teacher")}" alt=""><div class="bubble">${t("q_level")}</div></div>
      <div class="grid2">${t("levels").map((l, i) => `<button class="opt ${S.level === i + 1 ? "sel" : ""}" data-set="level" data-v="${i + 1}"><img src="${img(ims[i])}" alt=""><b>${esc(l[0])}</b><span>${esc(l[1])}</span></button>`).join("")}</div>`,
      !!S.level, "#ob/time");
  }
  function obTime() {
    const ims = ["time_morning", "time_lunch", "time_night", "time_other"];
    obStep("time", `
      <div class="guide"><img src="${img("guide_teacher")}" alt=""><div class="bubble">${t("q_time")}</div></div>
      ${t("times").map((x, i) => `<button class="opt row-opt ${S.time === i ? "sel" : ""}" data-set="time" data-v="${i}"><img src="${img(ims[i])}" alt=""><div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div></button>`).join("")}`,
      S.time !== null, "#plan");
  }
  function plan() {
    const basic = S.level <= 1;
    S.course = basic ? "hangul" : (S.level === 2 ? "hangul" : "read"); save();
    render(`
      <div class="top"><button class="back" data-back>‹</button><div class="bar"><i style="width:100%"></i></div></div>
      <div class="grow center">
        <p class="tag">${t("planTitle")}</p>
        <img src="${img("study_plan")}" alt="" style="width:200px;margin:18px auto" class="bob">
        <h2>${esc(L(courseById(S.course).title))}</h2>
        <p class="muted" style="font-weight:700">${esc(basic ? t("planBasic") : t("planTopik"))}</p>
        <div class="guide" style="text-align:left;margin-top:20px"><img src="${img("guide_teacher")}" alt=""><div class="bubble">${esc(t("guideHi"))}</div></div>
      </div>
      <button class="btn mint" data-act="finishOb">${t("cont")}</button>`);
  }

  /* ---------- main tabs ---------- */
  const tabs = on => `<nav class="tabs">
    <button class="tab ${on === "home" ? "on" : ""}" data-go="#home"><i>🏠</i>${t("home")}</button>
    <button class="tab ${on === "courses" ? "on" : ""}" data-go="#courses"><i>📚</i>${t("courses")}</button>
    <button class="tab ${on === "me" ? "on" : ""}" data-go="#me"><i>🙂</i>${t("me")}</button></nav>`;
  const chips = () => `<div class="chips"><span class="chip"><img src="${img("streak")}" alt="">${S.streak}</span><span class="chip"><img src="${img("xp")}" alt="">${S.xp}</span></div>`;

  function home() {
    const c = courseById(defaultCourse());
    const nx = nextNode(c);
    const started = allNodes(c).some(n => S.done[n.id]);
    render(`
      <div class="top">${langBtn()}<div class="grow"></div>${chips()}</div>
      <div class="hero">
        <span class="tag">${t("recommended")}</span>
        <img class="cover bob" src="${img(c.cover)}" alt="">
        <div class="level">${t("level")} ${c.level}</div>
        <h2>${esc(L(c.title))}</h2>
        ${nx ? `<div class="nextup"><img src="${img(nx.type === "exam" ? "node_exam" : nx.type === "review" ? "node_review" : "node_lesson")}" alt=""><div><span class="muted small">${t("nextLesson")}</span><br><b>${esc(L(nx.title))}</b></div></div>` : `<p><b>${t("allDone")}</b></p>`}
        <button class="btn mint" data-go="#path/${c.id}">${started ? t("continueCourse") : t("startCourse")}</button>
      </div>
      <div class="guide" style="margin-top:18px"><img src="${img("guide_teacher")}" alt=""><div class="bubble">${esc(t("guideHi"))}</div></div>
      <div class="grow"></div>
      ${tabs("home")}`);
  }
  function courses() {
    render(`
      <div class="top"><h2 class="grow">${t("courses")}</h2>${chips()}</div>
      ${COURSES.map(c => `<button class="course" ${c.soon ? `data-act="soon"` : `data-act="pickCourse" data-v="${c.id}"`}>
        <img src="${img(c.cover)}" alt=""><div><div class="level">${t("level")} ${c.level}</div><b>${esc(L(c.title))}</b></div>
        ${c.soon ? `<span class="soon">${t("soon")}</span>` : `<span class="soon">${allNodes(c).filter(n => S.done[n.id]).length}/${allNodes(c).filter(n => n.qs.length).length}</span>`}</button>`).join("")}
      <div class="grow"></div>${tabs("courses")}`);
  }
  function me() {
    const names = t("crewNames"), chars = ["tiger", "magpie", "bear", "shiba", "rabbit", "otter"];
    render(`
      <div class="top"><h2 class="grow">${t("meTitle")}</h2>${langBtn()}</div>
      <div class="stats">
        <div class="stat"><img src="${img("streak")}" alt=""><b>${S.streak}</b><span class="muted small">${t("streak")}</span></div>
        <div class="stat"><img src="${img("xp")}" alt=""><b>${S.xp}</b><span class="muted small">XP</span></div>
      </div>
      <p><b>${t("lessonsDone")}:</b> ${Object.keys(S.done).length}</p>
      <h2 style="font-size:18px;margin-top:10px">${t("crew")}</h2><p class="muted small" style="margin:0">${t("crewSub")}</p>
      <div class="cast">${chars.map((c, i) => `<div><img src="${img(c)}" alt="">${esc(names[i])}</div>`).join("")}</div>
      <button class="btn ghost" style="margin-top:20px" data-act="reset">${t("reset")}</button>
      <div class="grow"></div>${tabs("me")}`);
  }

  /* ---------- course path ---------- */
  function path(cid) {
    const c = courseById(cid); if (!c || c.soon) return go("#courses");
    S.course = cid; save();
    const firstOpen = nextNode(c);
    const offs = [0, 60, 0, -60];
    let k = 0;
    render(`
      <div class="top"><button class="back" data-go="#home">‹</button><b class="grow">${esc(L(c.title))}</b>${chips()}</div>
      ${c.units.map(u => `
        <div class="unit-head"><img src="${img(u.img)}" alt=""><div><b>${esc(L(u.title))}</b><span class="muted small ko">${esc(L(u.sub))}</span></div></div>
        <div class="path">${u.nodes.map(n => {
          const done = !!S.done[n.id], open = isOpen(c, n), cur = firstOpen === n && open;
          const pic = !open && !done ? "node_locked" : n.type === "exam" ? "node_exam" : n.type === "review" ? "node_review" : "node_lesson";
          const x = offs[k++ % 4];
          return `<button class="node ${done ? "done" : ""} ${cur ? "current" : ""} ${!open && !done ? "locked" : ""}" style="transform:translateX(${x}px)" data-act="openNode" data-v="${n.id}">
            <img src="${img(pic)}" alt=""><span class="lbl ko">${esc(L(n.title))}</span></button>`;
        }).join("")}</div>`).join("")}`);
  }

  /* ---------- lesson ---------- */
  let LS = null; // lesson state
  function startLesson(id) {
    const f = findNode(id); if (!f || !f.n.qs.length) return go("#home");
    LS = { f, i: 0, sel: null, built: [], right: 0, char: f.u.img === "guide_teacher" ? "tiger" : f.u.img };
    question();
  }
  function question() {
    const { f, i } = LS, q = f.n.qs[i];
    LS.sel = null; LS.built = [];
    const pct = Math.round(i / f.n.qs.length * 100);
    let body = "";
    if (q.t === "pick") body = `<p class="prompt">${t(q.ask)}</p><div class="big-ko">${esc(q.ko)}</div>
      <button class="lang" style="margin:0 auto 14px;display:block" data-act="say" data-v="${esc(q.ko)}">🔊 ${t("listen")}</button>
      <div class="choices">${q.opts.map((o, j) => `<button class="choice" data-act="sel" data-v="${j}">${opt(o)}</button>`).join("")}</div>`;
    if (q.t === "listen") body = `<p class="prompt">${t(q.ask)}</p><button class="speak" data-act="say" data-v="${esc(q.say)}" aria-label="${t("listen")}">🔊</button>
      <div class="choices">${q.opts.map((o, j) => `<button class="choice ko" data-act="sel" data-v="${j}">${esc(o)}</button>`).join("")}</div>`;
    if (q.t === "build") body = `<p class="prompt">${t("buildIt")}</p><h2>“${esc(L(q.mean))}”</h2>
      <div class="build" id="build"></div>
      <div class="tiles">${q.tiles.map((x, j) => `<button class="tile" data-act="tile" data-v="${j}">${esc(x)}</button>`).join("")}</div>`;
    if (q.t === "read") body = `<p class="prompt">${t("readQ")}</p>
      <div class="hero ko" style="text-align:left;font-size:19px;font-weight:700;line-height:1.7">${esc(q.text)}</div>
      <p style="font-weight:900">${esc(L(q.ask))}</p>
      <div class="choices">${q.opts.map((o, j) => `<button class="choice ko" data-act="sel" data-v="${j}">${opt(o)}</button>`).join("")}</div>`;
    render(`
      <div class="top"><button class="back" data-act="quit" aria-label="Close">✕</button><div class="bar"><i style="width:${pct}%"></i></div></div>
      ${body}
      <div class="footer"><button class="btn" id="check" data-act="check" disabled>${t("check")}</button></div>`);
    if (q.t === "listen") setTimeout(() => speak(q.say), 350);
  }
  function check() {
    const q = LS.f.n.qs[LS.i];
    let ok;
    if (q.t === "build") ok = LS.built.map(j => q.tiles[j]).join("") === q.a.join("");
    else {
      ok = LS.sel === q.a;
      document.querySelectorAll(".choice").forEach((b, j) => { if (j === q.a) b.classList.add("right"); else if (j === LS.sel) b.classList.add("wrong"); });
    }
    if (ok) LS.right++;
    const answer = q.t === "build" ? q.a.join("") : q.t === "pick" || q.t === "read" ? opt(q.opts[q.a]).replace(/<[^>]+>/g, " ") : q.opts[q.a];
    const praise = t("right")[Math.floor(Math.random() * 4)];
    const pic = ok ? (LS.char === "tiger" ? "tiger_cheer" : LS.char) : (LS.char === "magpie" ? "magpie_sad" : "tiger_think");
    document.getElementById("check").parentElement.style.visibility = "hidden";
    const sh = document.createElement("div");
    sh.className = `sheet ${ok ? "ok" : "no"}`;
    sh.innerHTML = `<div class="sheet-in">
      <div class="fb"><img src="${img(pic)}" alt=""><div><b>${ok ? praise : t("wrong")}</b>${ok ? "" : `<p>${t("answerIs")} <span class="ko">${esc(answer)}</span></p>`}</div></div>
      <button class="btn ${ok ? "mint" : "coral"}" data-act="next">${t("next")}</button>
      <button class="ask" data-act="tutor">🪨 ${t("askTutor")}</button></div>`;
    $app.appendChild(sh);
    if (q.t !== "listen") speak(q.t === "build" ? q.a.join("") : q.t === "pick" ? q.ko : "");
  }
  function next() {
    LS.i++;
    if (LS.i < LS.f.n.qs.length) return question();
    finish();
  }
  function finish() {
    const n = LS.f.n, first = !S.done[n.id];
    const gained = 10 + LS.right * 2;
    S.done[n.id] = true; S.xp += gained;
    const today = new Date().toDateString();
    if (S.lastDay !== today) { const y = new Date(Date.now() - 864e5).toDateString(); S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = today; }
    save();
    render(`
      <div class="grow center">
        <img class="done-img" src="${img("celebration")}" alt="">
        <h1>${t("lessonDone")}</h1>
        <div class="stats">
          <div class="stat"><img src="${img("xp")}" alt=""><b>+${gained}</b><span class="muted small">${t("xpEarned")}</span></div>
          <div class="stat"><img src="${img("streak")}" alt=""><b>${S.streak}</b><span class="muted small">${t("streak")}</span></div>
        </div>
        <img src="${img(LS.char === "tiger" ? "tiger_cheer" : LS.char)}" alt="" style="width:120px;margin:0 auto" class="bob">
      </div>
      <button class="btn mint" data-go="#path/${LS.f.c.id}">${t("keepGoing")}</button>
      <button class="btn ghost" data-go="#home">${t("backHome")}</button>`);
  }

  /* ---------- AI tutor ---------- */
  function tutor() {
    const q = LS.f.n.qs[LS.i];
    const box = document.createElement("div");
    box.className = "tutor";
    box.innerHTML = `<div class="tutor-in" role="dialog" aria-label="${t("tutorTitle")}">
      <div class="handle"></div>
      <div class="tutor-head"><img src="${img("guide_teacher")}" alt=""><b class="grow">${t("tutorTitle")}</b><button class="back" data-act="closeTutor" aria-label="Close">✕</button></div>
      <div class="msgs" id="msgs"><div class="m t">${esc(L(q.x))}</div></div>
      <div class="quick">${t("quick").map(s => `<button data-act="quick">${esc(s)}</button>`).join("")}</div>
      <form class="inputrow" id="tform"><input id="tin" placeholder="${t("tutorPh")}" autocomplete="off"><button>${t("send")}</button></form></div>`;
    document.body.appendChild(box);
    box.addEventListener("click", e => { if (e.target === box) box.remove(); });
    box.querySelector("#tform").addEventListener("submit", e => { e.preventDefault(); const v = box.querySelector("#tin").value.trim(); if (v) { box.querySelector("#tin").value = ""; askAI(v); } });
  }
  async function askAI(text) {
    const q = LS.f.n.qs[LS.i], msgs = document.getElementById("msgs");
    msgs.insertAdjacentHTML("beforeend", `<div class="m u">${esc(text)}</div><div class="m t" id="typing">…</div>`);
    msgs.scrollTop = msgs.scrollHeight;
    const context = { type: q.t, korean: q.ko || q.say || q.text || "", choices: q.opts || q.tiles, answer: q.t === "build" ? q.a.join("") : q.opts[q.a], explanation: q.x.en };
    let reply = null;
    try {
      const r = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: text, context, lang: S.lang }) });
      if (r.ok) reply = (await r.json()).reply;
    } catch {}
    document.getElementById("typing").remove();
    msgs.insertAdjacentHTML("beforeend", `<div class="m t">${esc(reply || `${t("tutorOffline")}\n\n${L(q.x)}`)}</div>`);
    msgs.scrollTop = msgs.scrollHeight;
  }

  /* ---------- events & routing ---------- */
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-go],[data-act],[data-set],[data-back]");
    if (!el) return;
    if (el.dataset.go) return go(el.dataset.go);
    if (el.hasAttribute("data-back")) return history.back();
    if (el.dataset.set) {
      const k = el.dataset.set, v = el.dataset.v;
      S[k] = k === "lang" ? v : Number(v); save(); return route();
    }
    const a = el.dataset.act, v = el.dataset.v;
    if (a === "lang") { S.lang = S.lang === "en" ? "id" : "en"; save(); return route(); }
    if (a === "finishOb") { S.onboarded = true; save(); return go("#home"); }
    if (a === "pickCourse") return go("#path/" + v);
    if (a === "soon") return toast(t("soon") + " 🌱");
    if (a === "reset") { if (confirm(t("reset") + "?")) { localStorage.removeItem(KEY); location.hash = ""; location.reload(); } return; }
    if (a === "openNode") {
      const f = findNode(v);
      if (!f.n.qs.length) return toast(t("soon") + " 🌱");
      if (!isOpen(f.c, f.n) && !S.done[v]) return toast(t("locked"));
      return go("#lesson/" + v);
    }
    if (a === "say") return speak(v);
    if (a === "sel") {
      if (document.querySelector(".sheet")) return;
      LS.sel = Number(v);
      document.querySelectorAll(".choice").forEach(b => b.classList.toggle("sel", b === el));
      document.getElementById("check").disabled = false;
      const q = LS.f.n.qs[LS.i]; if (q.t === "listen") speak(q.opts[LS.sel]);
      return;
    }
    if (a === "tile") {
      const q = LS.f.n.qs[LS.i], j = Number(v);
      if (el.closest("#build")) { LS.built = LS.built.filter(x => x !== j); document.querySelector(`.tiles [data-v="${j}"]`).classList.remove("used"); el.remove(); }
      else { if (document.querySelector(".sheet")) return; LS.built.push(j); el.classList.add("used"); document.getElementById("build").insertAdjacentHTML("beforeend", `<button class="tile" data-act="tile" data-v="${j}">${esc(q.tiles[j])}</button>`); speak(q.tiles[j]); }
      document.getElementById("check").disabled = LS.built.length === 0;
      return;
    }
    if (a === "check") return check();
    if (a === "next") return next();
    if (a === "tutor") return tutor();
    if (a === "quick") return askAI(el.textContent);
    if (a === "closeTutor") return el.closest(".tutor").remove();
    if (a === "quit") return go("#path/" + LS.f.c.id);
  });

  function route() {
    document.querySelectorAll(".tutor,.sheet").forEach(x => x.remove());
    document.documentElement.lang = S.lang;
    const h = location.hash.slice(1);
    const [p, arg] = h.split("/");
    if (!S.onboarded && !["", "ob", "plan"].includes(p)) return welcome();
    if (p === "ob" && arg === "lang") return obLang();
    if (p === "ob" && arg === "level") return obLevel();
    if (p === "ob" && arg === "time") return obTime();
    if (p === "plan") return plan();
    if (p === "courses") return courses();
    if (p === "me") return me();
    if (p === "path") return path(arg);
    if (p === "lesson") return startLesson(arg);
    if (p === "home" || S.onboarded) return home();
    return welcome();
  }
  window.addEventListener("hashchange", route);
  if ("speechSynthesis" in window) speechSynthesis.getVoices();
  route();
})();
