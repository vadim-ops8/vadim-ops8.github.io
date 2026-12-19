/* Wordrush — vocabulary game as a Telegram Mini App (demo).
   Ukrainian speakers learn English, English speakers learn Ukrainian (follows the UI language).
   Timed 10-question lessons, combo multiplier, daily goal & streak, friends leaderboard, share results to a chat. */
(() => {
  const { icon, t, L } = Core;
  const S = () => Core.state;
  const { inTG, haptic, view } = TGKit;

  const TOPICS = [
    { id: "food", emoji: "🍎", name: { en: "Food", uk: "Їжа" } },
    { id: "travel", emoji: "✈️", name: { en: "Travel", uk: "Подорожі" } },
    { id: "home", emoji: "🏠", name: { en: "Home", uk: "Дім" } },
    { id: "feel", emoji: "😊", name: { en: "Feelings", uk: "Почуття" } },
    { id: "city", emoji: "🏙️", name: { en: "City", uk: "Місто" } },
    { id: "work", emoji: "💼", name: { en: "Work", uk: "Робота" } },
  ];
  const W = (topic, emoji, en, uk) => ({ id: en.toLowerCase().replace(/\W+/g, "-"), topic, emoji, en, uk });
  const WORDS = [
    W("food", "🍎", "apple", "яблуко"), W("food", "🍞", "bread", "хліб"), W("food", "🧀", "cheese", "сир"), W("food", "🥛", "milk", "молоко"), W("food", "🍳", "breakfast", "сніданок"), W("food", "🥕", "carrot", "морква"), W("food", "🍲", "soup", "суп"), W("food", "🍓", "strawberry", "полуниця"),
    W("travel", "✈️", "plane", "літак"), W("travel", "🧳", "suitcase", "валіза"), W("travel", "🎫", "ticket", "квиток"), W("travel", "🗺️", "map", "мапа"), W("travel", "🏨", "hotel", "готель"), W("travel", "🚆", "train", "потяг"), W("travel", "🏖️", "beach", "пляж"), W("travel", "🛂", "passport", "паспорт"),
    W("home", "🛏️", "bed", "ліжко"), W("home", "🪑", "chair", "стілець"), W("home", "🚪", "door", "двері"), W("home", "🪟", "window", "вікно"), W("home", "🔑", "key", "ключ"), W("home", "🛁", "bath", "ванна"), W("home", "🍽️", "kitchen", "кухня"), W("home", "🪴", "plant", "рослина"),
    W("feel", "😊", "happy", "щасливий"), W("feel", "😢", "sad", "сумний"), W("feel", "😴", "tired", "втомлений"), W("feel", "😠", "angry", "сердитий"), W("feel", "😨", "scared", "наляканий"), W("feel", "🤩", "excited", "у захваті"), W("feel", "😌", "calm", "спокійний"), W("feel", "🤒", "sick", "хворий"),
    W("city", "🏦", "bank", "банк"), W("city", "🌉", "bridge", "міст"), W("city", "🚏", "bus stop", "зупинка"), W("city", "🏥", "hospital", "лікарня"), W("city", "🌳", "park", "парк"), W("city", "🏛️", "museum", "музей"), W("city", "🛒", "shop", "крамниця"), W("city", "🚦", "traffic light", "світлофор"),
    W("work", "💻", "laptop", "ноутбук"), W("work", "📅", "meeting", "зустріч"), W("work", "📧", "email", "лист"), W("work", "💰", "salary", "зарплата"), W("work", "📈", "growth", "зростання"), W("work", "☕", "break", "перерва"), W("work", "🤝", "deal", "угода"), W("work", "🗂️", "folder", "тека"),
  ];
  const byId = id => WORDS.find(w => w.id === id);
  /* learning direction follows the UI: Ukrainian UI → learn English, English UI → learn Ukrainian */
  const target = w => Core.lang === "uk" ? w.en : w.uk;
  const native = w => Core.lang === "uk" ? w.uk : w.en;
  const targetLang = () => Core.lang === "uk" ? "en-US" : "uk-UA";
  const spk = (n = 20) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>`;
  const LESSON = 10, QTIME = 12, GOAL = 60;
  const canSpeak = () => "speechSynthesis" in window;
  function say(text) {
    if (!canSpeak()) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = targetLang(); u.rate = .9; speechSynthesis.speak(u); } catch {}
  }

  const today = () => Core.ymd(new Date());
  const todayXP = () => S().days[today()] || 0;
  const level = xp => Math.floor(xp / 300) + 1;
  const streakNow = () => { let n = 0, d = new Date(); if (!S().days[today()]) d = Core.addDays(d, -1); while (S().days[Core.ymd(d)]) { n++; d = Core.addDays(d, -1); } return n; };
  const learned = topic => WORDS.filter(w => (!topic || w.topic === topic) && (S().known[w.id] || 0) >= 2).length;
  const shuffle = (a, seed) => a.map((x, i) => [Core.rand(seed + i), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

  /* ---------- lesson engine ---------- */
  function buildLesson(topic) {
    const seed = Date.now() + "";
    const pool = shuffle(WORDS.filter(w => !topic || w.topic === topic), seed);
    /* weaker words first, then fill */
    pool.sort((a, b) => (S().known[a.id] || 0) - (S().known[b.id] || 0));
    const picks = pool.slice(0, LESSON);
    const types = ["translate", "reverse", "emoji", canSpeak() ? "listen" : "translate"];
    return picks.map((w, i) => {
      const type = types[Math.floor(Core.rand(seed + "t" + i) * types.length)];
      const others = shuffle(WORDS.filter(x => x.id !== w.id && (x.topic === w.topic || Core.rand(seed + x.id) < .2)), seed + i).slice(0, 3);
      return { w: w.id, type, opts: shuffle([w, ...others], seed + "o" + i).map(x => x.id) };
    });
  }
  const optLabel = (q, id) => q.type === "reverse" ? native(byId(id)) : target(byId(id));
  const ask = q => { const w = byId(q.w); return q.type === "translate" ? native(w) : q.type === "reverse" ? target(w) : q.type === "emoji" ? w.emoji : "🔊"; };
  const prompt = q => t({ translate: "pTranslate", reverse: "pReverse", emoji: "pEmoji", listen: "pListen" }[q.type]);

  function answer(idx) {
    const g = S().game; if (!g || g.answered != null) return;
    const q = g.qs[g.i], ok = idx >= 0 && q.opts[idx] === q.w, secs = (Date.now() - g.t0) / 1000;
    Core.set(s => {
      const G = s.game; G.answered = idx;
      if (ok) { G.combo++; G.best = Math.max(G.best, G.combo); const mult = Math.min(3, 1 + Math.floor(G.combo / 3)), gain = 10 * mult + (secs < 4 ? 5 : 0); G.xp += gain; G.correct++; G.last = gain; s.known[q.w] = (s.known[q.w] || 0) + 1; }
      else { G.combo = 0; G.last = 0; G.wrong.push(q.w); s.known[q.w] = Math.max(0, (s.known[q.w] || 0) - 1); }
    });
    haptic(ok ? "success" : "error");
    if (q.type === "listen" || !ok) say(target(byId(q.w)));
    setTimeout(next, ok ? 750 : 1500);
  }
  function next() {
    const g = S().game; if (!g) return;
    if (g.i + 1 >= g.qs.length) return finish();
    Core.set(s => { s.game.i++; s.game.answered = null; s.game.t0 = Date.now(); });
    const q = S().game.qs[S().game.i]; if (q.type === "listen") setTimeout(() => say(target(byId(q.w))), 250);
  }
  function finish() {
    const g = S().game, wasFirst = !todayXP();
    Core.set(s => { s.days[today()] = (s.days[today()] || 0) + g.xp; s.xp += g.xp; s.weekXP += g.xp; s.lessons++; s.result = { xp: g.xp, correct: g.correct, total: g.qs.length, best: g.best, wrong: g.wrong, first: wasFirst, topic: g.topic }; s.game = null; });
    haptic("success"); Core.go("result");
  }

  /* ---------- screens ---------- */
  const ring = (v, max, s = 120, w = 12) => { const r = (s - w) / 2, C = 2 * Math.PI * r, p = Math.min(1, v / max); return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${w}"/><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${s / 2} ${s / 2})"/></svg>`; };
  const userName = () => TGKit.user()?.first_name || t("youCap");

  function home() {
    const st = streakNow(), tx = todayXP();
    const week = Array.from({ length: 7 }, (_, i) => Core.addDays(new Date(), i - 6));
    return view(`<header class="hdr"><div class="brand"><span class="logo-w">W</span><b>Wordrush</b></div>${Core.langChip()}<span class="streak ${S().days[today()] ? "on" : ""}">🔥 ${st}</span></header>
      <div class="pad">
        <div class="course">${t("course")}</div>
        <div class="goal-card"><div class="goal-ring">${ring(tx, GOAL)}<div><b>${tx}</b><span>/ ${GOAL} XP</span></div></div>
          <div class="grow"><b class="h2">${tx >= GOAL ? t("goalDone") : t("goalT")}</b><p class="small muted">${tx >= GOAL ? t("goalDoneS") : t("goalS", { n: GOAL - tx })}</p>
          <div class="week">${week.map(d => { const k = Core.ymd(d), on = S().days[k]; return `<span class="${on ? "on" : ""} ${k === today() ? "today" : ""}"><i>${on ? "🔥" : ""}</i>${Core.date(d, { weekday: "narrow" })}</span>`; }).join("")}</div></div></div>
      </div>
      <section class="sec"><div class="sec-h"><h2>${t("topics")}</h2><span class="muted small">${t("learnedN", { n: learned(), t: WORDS.length })}</span></div>
        <div class="pad topics">${TOPICS.map(tp => { const n = WORDS.filter(w => w.topic === tp.id).length, k = learned(tp.id); return `<button class="topic" data-act="start" data-id="${tp.id}"><span class="em">${tp.emoji}</span><b>${L(tp.name)}</b><div class="bar"><i style="width:${k / n * 100}%"></i></div><span class="tiny muted">${k}/${n}</span></button>`; }).join("")}</div></section>
      <div class="pad"><button class="invite" data-act="invite"><span>👋</span><div class="grow"><b>${t("inviteT")}</b><div class="small muted">${t("inviteS")}</div></div>${icon("right", 18)}</button></div>`,
      { text: t("startDaily"), act: "start" });
  }

  function play() {
    const g = S().game; if (!g) return home();
    const q = g.qs[g.i], w = byId(q.w), el = Math.min(QTIME, (Date.now() - g.t0) / 1000), done = g.answered != null;
    const mult = Math.min(3, 1 + Math.floor(g.combo / 3));
    return view(`<div class="play-top"><button class="icon-btn sm" data-act="quit" aria-label="${t("quit")}">${icon("x", 18)}</button><div class="prog"><i style="width:${(g.i + (done ? 1 : 0)) / g.qs.length * 100}%"></i></div><span class="xp-pill">${g.xp} XP</span></div>
      <div class="pad play">
        <div class="timer"><i style="animation-duration:${QTIME}s;animation-delay:-${el.toFixed(2)}s;${done ? "animation-play-state:paused" : ""}"></i></div>
        <div class="row between"><span class="kick">${prompt(q)}</span>${g.combo >= 2 ? `<span class="combo">🔥 ${t("combo")} ×${mult}</span>` : ""}</div>
        <div class="card-q ${q.type}">${q.type === "listen" ? `<button class="speak" data-act="say" aria-label="${t("listen")}">${spk(34)}<span>${t("tapListen")}</span></button>` : `<span class="${q.type === "emoji" ? "big-emoji" : "word"}">${Core.esc(ask(q))}</span>`}
          ${q.type === "translate" || q.type === "reverse" ? `<span class="hint">${w.emoji}</span>` : ""}</div>
        <div class="opts">${q.opts.map((id, i) => { const right = id === q.w, picked = g.answered === i; return `<button class="opt ${done ? (right ? "right" : picked ? "wrong" : "dim") : ""}" data-act="ans" data-i="${i}" ${done ? "disabled" : ""}><span class="k">${i + 1}</span>${Core.esc(optLabel(q, id))}</button>`; }).join("")}</div>
        ${done ? `<div class="feedback ${g.qs[g.i].opts[g.answered] === q.w ? "ok" : "bad"}">${g.qs[g.i].opts[g.answered] === q.w ? `${t("great")} +${g.last} XP` : g.answered < 0 ? t("timeUp", { w: target(w) }) : t("correctIs", { w: target(w) })}</div>` : ""}
      </div>`, null, false);
  }

  function result() {
    const r = S().result; if (!r) return home();
    const acc = Math.round(r.correct / r.total * 100), st = streakNow();
    const stars = acc >= 90 ? 3 : acc >= 60 ? 2 : 1;
    return view(`<div class="pad result">
        <div class="confetti">${Array.from({ length: 18 }, (_, i) => `<i style="left:${Core.rand("c" + i) * 100}%;animation-delay:${(Core.rand("d" + i) * .6).toFixed(2)}s;background:${["#6c3cf0", "#ffb020", "#22c55e", "#ff5c8a"][i % 4]}"></i>`).join("")}</div>
        <div class="stars">${[1, 2, 3].map(n => `<span class="${n <= stars ? "on" : ""}">★</span>`).join("")}</div>
        <div class="h1">${t(stars === 3 ? "r3" : stars === 2 ? "r2" : "r1")}</div>
        <div class="res-grid"><div><b>+${r.xp}</b><span>XP</span></div><div><b>${acc}%</b><span>${t("accuracy")}</span></div><div><b>×${Math.min(3, 1 + Math.floor(r.best / 3))}</b><span>${t("bestCombo")}</span></div></div>
        ${r.first ? `<div class="streak-up">🔥 <b>${t("streakUp", { n: st })}</b></div>` : ""}
        ${r.wrong.length ? `<div class="kick" style="margin:18px 0 8px;text-align:left">${t("review")}</div><div class="list">${[...new Set(r.wrong)].map(id => { const w = byId(id); return `<button class="item" data-act="sayW" data-id="${id}"><span class="em-s">${w.emoji}</span><span class="grow"><b>${Core.esc(target(w))}</b> <span class="muted">— ${Core.esc(native(w))}</span></span>${spk(18)}</button>`; }).join("")}</div>` : `<p class="muted" style="margin-top:14px">${t("perfect")}</p>`}
        <div class="grid2" style="margin-top:18px"><button class="btn line" data-act="shareRes">${icon("nav", 18)}${t("share")}</button><button class="btn line" data-go="home">${t("done")}</button></div>
      </div>`, { text: t("again"), act: "start", id: r.topic || "" }, false);
  }

  /* friends: fixed demo players; "you" uses your real XP this week */
  const FRIENDS = [["Olena", "🦊", 410], ["Max", "🐻", 355], ["Iryna", "🐱", 290], ["Dmytro", "🐺", 240], ["Sofia", "🐼", 185], ["Andrii", "🦉", 120], ["Kateryna", "🐨", 75]];
  function board() {
    const me = { name: userName(), emoji: "⭐", xp: S().weekXP, me: true };
    const list = [...FRIENDS.map(([name, emoji, xp]) => ({ name, emoji, xp })), me].sort((a, b) => b.xp - a.xp);
    const rank = list.indexOf(me) + 1, top = list.slice(0, 3);
    return view(`${Core.header({ title: t("leaderboard"), left: true, right: Core.langChip() })}
      <div class="pad">
        <div class="podium">${[1, 0, 2].map(i => top[i] ? `<div class="pod p${i + 1} ${top[i].me ? "me" : ""}"><span class="ava">${top[i].emoji}</span><b>${Core.esc(top[i].name)}</b><span>${top[i].xp} XP</span><div class="step">${i + 1}</div></div>` : "").join("")}</div>
        <div class="rank-note">${t("yourRank", { r: rank, n: list.length })}${rank > 1 ? ` · ${t("toNext", { n: list[rank - 2].xp - me.xp + 1, who: list[rank - 2].name })}` : ` · ${t("first")}`}</div>
        <div class="list">${list.map((p, i) => `<div class="item lb ${p.me ? "me" : ""}"><span class="pos">${i + 1}</span><span class="ava s">${p.emoji}</span><b class="grow">${Core.esc(p.name)}${p.me && TGKit.user() ? ` <span class="muted small">(${t("you")})</span>` : ""}</b><span class="b">${p.xp} XP</span></div>`).join("")}</div>
        <button class="btn line block" style="margin-top:14px" data-act="invite">${icon("users", 18)}${t("invite")}</button>
        <p class="tiny muted" style="text-align:center;margin-top:10px">${t("weekReset")}</p>
      </div>`, null);
  }

  function profile() {
    const days = Array.from({ length: 28 }, (_, i) => Core.ymd(Core.addDays(new Date(), i - 27))), lv = level(S().xp), into = S().xp % 300;
    const badges = [["🔥", "b1", streakNow() >= 3], ["🎯", "b2", S().perfect], ["📚", "b3", learned() >= 20], ["⚡", "b4", S().lessons >= 10]];
    return view(`${Core.header({ title: t("profile"), left: true, right: Core.langChip() })}
      <div class="pad stack">
        <div class="card me-card"><span class="ava big">⭐</span><div class="grow"><b class="h2">${Core.esc(userName())}</b><div class="small muted">${t("levelN", { n: lv })} · ${S().xp} XP</div><div class="bar"><i style="width:${into / 3}%"></i></div><div class="tiny muted">${t("toLevel", { n: 300 - into, l: lv + 1 })}</div></div></div>
        <div class="grid3"><div class="card"><b>${streakNow()}</b><span class="tiny muted">${t("dayStreak")}</span></div><div class="card"><b>${learned()}</b><span class="tiny muted">${t("wordsL")}</span></div><div class="card"><b>${S().lessons}</b><span class="tiny muted">${t("lessonsL")}</span></div></div>
        <div class="kick" style="margin-top:6px">${t("activity")}</div>
        <div class="card heat">${days.map(d => { const x = S().days[d] || 0; return `<i title="${d}: ${x} XP" style="opacity:${x ? .35 + Math.min(1, x / GOAL) * .65 : 1};background:${x ? "var(--accent)" : "var(--track)"}"></i>`; }).join("")}</div>
        <div class="kick" style="margin-top:6px">${t("badges")}</div>
        <div class="badges">${badges.map(([e, k, on]) => `<div class="badge-c ${on ? "on" : ""}"><span>${e}</span><b>${t(k)}</b><span class="tiny muted">${t(k + "S")}</span></div>`).join("")}</div>
        <div class="list" style="margin-top:6px">${Core.langRow()}${Core.resetRow()}</div>
        <p class="tiny muted" style="text-align:center">${t("dirNote")} · ${inTG ? t("inTG") : t("inBrowser")}</p>
      </div>`, null);
  }

  /* ---------- actions ---------- */
  const actions = {
    start({ id }) {
      const qs = buildLesson(id || null);
      Core.set(s => s.game = { topic: id || null, qs, i: 0, answered: null, t0: Date.now(), xp: 0, combo: 0, best: 0, correct: 0, wrong: [], last: 0 });
      Core.go("play"); haptic("medium");
      if (qs[0].type === "listen") setTimeout(() => say(target(byId(qs[0].w))), 400);
    },
    ans({ i }) { answer(+i); },
    say() { const g = S().game; if (g) say(target(byId(g.qs[g.i].w))); },
    sayW({ id }) { say(target(byId(id))); },
    quit() { Core.state.game = null; Core.save(); Core.go("home"); },
    shareRes() { const r = S().result; TGKit.share(location.href.split("#")[0], t("shareText", { xp: r.xp, acc: Math.round(r.correct / r.total * 100), s: streakNow() })); },
    invite() { TGKit.share(location.href.split("#")[0], t("inviteText")); },
  };
  /* keyboard 1–4 on desktop */
  document.addEventListener("keydown", e => { if (Core.route().name === "play" && /^[1-4]$/.test(e.key)) answer(+e.key - 1); });

  const i18n = {
    en: {
      course: "🇺🇦 Ukrainian for beginners", goalT: "Daily goal", goalS: "{n} XP to go — one lesson is enough", goalDone: "Goal reached!", goalDoneS: "Come back tomorrow to keep the streak.",
      topics: "Topics", learnedN: "{n} of {t} words learned", startDaily: "Start daily lesson", inviteT: "Learn with friends", inviteS: "Invite them from Telegram and compete weekly",
      pTranslate: "Translate", pReverse: "What does it mean?", pEmoji: "Name it", pListen: "Listen and choose", tapListen: "Tap to listen", listen: "Listen",
      combo: "combo", great: "Great!", correctIs: "Correct: {w}", timeUp: "Time’s up — it’s {w}", quit: "Quit",
      r3: "Perfect lesson!", r2: "Nice work!", r1: "Keep going!", accuracy: "accuracy", bestCombo: "best combo", streakUp: "{n}-day streak!", review: "Words to review", perfect: "No mistakes — impressive.",
      share: "Share", done: "Done", again: "One more lesson",
      leaderboard: "Weekly league", you: "you", youCap: "You", yourRank: "You’re #{r} of {n}", toNext: "{n} XP to pass {who}", first: "you’re leading!", invite: "Invite friends", weekReset: "The league resets every Monday",
      profile: "Profile", levelN: "Level {n}", toLevel: "{n} XP to level {l}", dayStreak: "day streak", wordsL: "words", lessonsL: "lessons", activity: "Last 4 weeks", badges: "Badges",
      b1: "On fire", b1S: "3-day streak", b2: "Sharpshooter", b2S: "Perfect lesson", b3: "Bookworm", b3S: "20 words learned", b4: "Regular", b4S: "10 lessons",
      dirNote: "Switch to Ukrainian UI to learn English", inTG: "Running inside Telegram", inBrowser: "Browser preview — in Telegram it uses native buttons & haptics",
      shareText: "I just scored {xp} XP in Wordrush with {acc}% accuracy 🔥 {s}-day streak. Beat me?", inviteText: "Let’s learn words together in Wordrush — 2 minutes a day 🔥",
      tPlay: "Learn", tBoard: "League", tProfile: "Profile",
    },
    uk: {
      course: "🇬🇧 Англійська для початківців", goalT: "Мета на день", goalS: "Ще {n} XP — досить одного уроку", goalDone: "Мету виконано!", goalDoneS: "Повертайтеся завтра, щоб не перервати серію.",
      topics: "Теми", learnedN: "Вивчено {n} з {t} слів", startDaily: "Почати урок дня", inviteT: "Вчіться з друзями", inviteS: "Запросіть їх із Telegram і змагайтеся щотижня",
      pTranslate: "Перекладіть", pReverse: "Що це означає?", pEmoji: "Як це назвати?", pListen: "Послухайте й оберіть", tapListen: "Торкніться, щоб послухати", listen: "Послухати",
      combo: "комбо", great: "Чудово!", correctIs: "Правильно: {w}", timeUp: "Час вийшов — це {w}", quit: "Вийти",
      r3: "Ідеальний урок!", r2: "Гарна робота!", r1: "Так тримати!", accuracy: "точність", bestCombo: "найкраще комбо", streakUp: "Серія: {n} дн. поспіль!", review: "Слова для повторення", perfect: "Жодної помилки — вражає.",
      share: "Поділитися", done: "Готово", again: "Ще один урок",
      leaderboard: "Тижнева ліга", you: "ви", youCap: "Ви", yourRank: "Ви на {r}-му місці з {n}", toNext: "ще {n} XP, щоб обігнати {who}", first: "ви лідируєте!", invite: "Запросити друзів", weekReset: "Ліга оновлюється щопонеділка",
      profile: "Профіль", levelN: "Рівень {n}", toLevel: "{n} XP до рівня {l}", dayStreak: "днів поспіль", wordsL: "слів", lessonsL: "уроків", activity: "Останні 4 тижні", badges: "Відзнаки",
      b1: "У вогні", b1S: "3 дні поспіль", b2: "Снайпер", b2S: "Урок без помилок", b3: "Книгоїд", b3S: "20 вивчених слів", b4: "Постійний", b4S: "10 уроків",
      dirNote: "Перемкніть інтерфейс на англійську, щоб учити українську", inTG: "Працює всередині Telegram", inBrowser: "Перегляд у браузері — у Telegram будуть рідні кнопки й вібрація",
      shareText: "Я щойно набрав(-ла) {xp} XP у Wordrush з точністю {acc} % 🔥 Серія {s} дн. Переможеш?", inviteText: "Давай вчити слова разом у Wordrush — 2 хвилини на день 🔥",
      tPlay: "Навчання", tBoard: "Ліга", tProfile: "Профіль",
    },
  };

  /* demo history: a 4-day streak ending yesterday, so today's first lesson extends it */
  const seed = () => {
    const days = {}; [1, 2, 3, 4, 7, 8, 12, 15, 16].forEach((d, i) => days[Core.ymd(Core.addDays(new Date(), -d))] = 40 + (i * 23) % 50);
    const known = {}; WORDS.forEach((w, i) => { if (Core.rand("k" + w.id) < .3) known[w.id] = 2; });
    return { days, known, xp: 1340, weekXP: 165, lessons: 7, perfect: false, game: null, result: null };
  };

  TGKit.init({ name: "Wordrush", home: "home", tabs: ["home", "board", "profile"], actions, accent: "#6c3cf0" });
  Core.start({
    id: "wordrush", name: "Wordrush", home: "home", state: seed, i18n, actions,
    routes: { home, play, result, board, profile },
    tabs: [{ route: "home", icon: "home", label: "tPlay" }, { route: "board", icon: "trophy", label: "tBoard" }, { route: "profile", icon: "user", label: "tProfile" }],
    /* re-render during a question only to catch the timeout */
    tick: r => { if (r !== "play") return false; const g = S().game; if (g && g.answered == null && Date.now() - g.t0 > QTIME * 1000) { answer(-1); return false; } return false; },
    after(name) {
      TGKit.sync(name);
      if (name === "result" && S().result && S().result.correct === S().result.total && !S().perfect) { Core.state.perfect = true; Core.save(); }
    },
    splash: inTG ? null : () => `<div class="splash-logo"><span class="logo-w big">W</span><div class="h1">Wordrush</div><div class="kick">2 minutes a day · Telegram Mini App</div></div>`,
    about: {
      kind: { en: "Telegram Mini App · language game", uk: "Telegram Mini App · мовна гра" },
      tagline: { en: "Two-minute vocabulary lessons inside Telegram — streaks, combos and a weekly league with your friends.", uk: "Двохвилинні уроки слів просто в Telegram: серії днів, комбо й тижнева ліга з друзями." },
      features: [
        { en: "4 question types: translate, meaning, picture and listening (speech synthesis)", uk: "4 типи завдань: переклад, значення, картинка й аудіювання (синтез мовлення)" },
        { en: "12-second timer, combo multiplier, speed bonus", uk: "Таймер 12 секунд, множник комбо, бонус за швидкість" },
        { en: "Daily goal, streak calendar, levels and badges", uk: "Мета на день, календар серії, рівні й відзнаки" },
        { en: "Weekly league with friends; share results to any Telegram chat", uk: "Тижнева ліга з друзями; результатом можна поділитися в будь-який чат" },
        { en: "Learns your weak words first; UA ↔ EN direction follows the UI language", uk: "Спершу дає слова, які ви знаєте гірше; напрям UA ↔ EN залежить від мови інтерфейсу" },
      ],
    },
  });
  TGKit.mount();
})();
