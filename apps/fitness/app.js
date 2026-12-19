/* Forge — fitness club app (demo). */
(() => {
  const { icon, t, L, money } = Core;
  const S = () => Core.state;

  const TYPES = {
    hiit: { name: { en: "HIIT Burn", uk: "HIIT-спалювання" }, c: "#c6ff3d", ic: "flame", int: 3, dur: 45, kcal: 520, desc: { en: "Short, brutal intervals that keep your heart rate high. Expect burpees, sprints and kettlebells.", uk: "Короткі інтенсивні інтервали з високим пульсом. Берпі, спринти й гирі." } },
    strength: { name: { en: "Strength Lab", uk: "Силова лабораторія" }, c: "#ff8a3d", ic: "dumbbell", int: 2, dur: 60, kcal: 400, desc: { en: "Coached barbell work: squats, deadlifts and presses with progressive loading.", uk: "Робота зі штангою під наглядом тренера: присідання, станова тяга, жими з поступовим навантаженням." } },
    cycle: { name: { en: "Rhythm Cycle", uk: "Ритм-сайкл" }, c: "#3dd6ff", ic: "bolt", int: 3, dur: 45, kcal: 550, desc: { en: "Indoor cycling to a loud playlist. Climbs, sprints and a leaderboard on the big screen.", uk: "Сайкл під гучний плейлист. Підйоми, спринти й рейтинг на великому екрані." } },
    boxing: { name: { en: "Box & Core", uk: "Бокс і кор" }, c: "#ff4d6d", ic: "trophy", int: 3, dur: 50, kcal: 600, desc: { en: "Pad work, combos and core finishers. Gloves provided.", uk: "Робота на лапах, комбінації та вправи на прес наприкінці. Рукавиці надаємо." } },
    yoga: { name: { en: "Flow Yoga", uk: "Флоу-йога" }, c: "#b18cff", ic: "leaf", int: 1, dur: 60, kcal: 220, desc: { en: "Vinyasa flow to build mobility and calm the nervous system.", uk: "Віньяса-флоу для мобільності та спокою нервової системи." } },
    pilates: { name: { en: "Reformer Pilates", uk: "Пілатес на реформері" }, c: "#ffd23d", ic: "sparkle", int: 2, dur: 50, kcal: 280, desc: { en: "Controlled, low-impact strength on reformer machines. Max 10 people.", uk: "Контрольована силова робота без ударного навантаження на реформерах. До 10 людей." } },
  };
  const COACHES = [{ id: "maya", name: { en: "Maya", uk: "Мая" } }, { id: "dan", name: { en: "Dan", uk: "Ден" } }, { id: "iryna", name: { en: "Iryna", uk: "Ірина" } }, { id: "tom", name: { en: "Tom", uk: "Том" } }];
  const TIMES = ["7:00", "8:30", "12:15", "17:30", "18:45", "20:00"];
  const PLANS = [
    { id: "basic", name: "Basic", m: 39, perks: [{ en: "Gym floor access", uk: "Доступ до тренажерної зали" }, { en: "2 classes per week", uk: "2 заняття на тиждень" }, { en: "Locker & towel", uk: "Шафка й рушник" }] },
    { id: "pro", name: "Pro", m: 69, perks: [{ en: "Unlimited classes", uk: "Необмежені заняття" }, { en: "1 PT session / month", uk: "1 персональне тренування на місяць" }, { en: "Body scan every month", uk: "Сканування тіла щомісяця" }], hot: true },
    { id: "elite", name: "Elite", m: 119, perks: [{ en: "Everything in Pro", uk: "Усе з Pro" }, { en: "Weekly PT sessions", uk: "Щотижневі персональні тренування" }, { en: "Recovery zone & sauna", uk: "Зона відновлення й сауна" }, { en: "Bring a friend free", uk: "Друг — безкоштовно" }] },
  ];

  /* deterministic weekly schedule */
  function dayClasses(ymd) {
    const keys = Object.keys(TYPES);
    return TIMES.map((tm, i) => {
      const r = Core.rand(ymd + i), type = keys[Math.floor(r * keys.length)], T = TYPES[type];
      const cap = type === "pilates" ? 10 : 16 + Math.floor(Core.rand(ymd + i + "c") * 8);
      const taken = Math.min(cap, Math.floor(Core.rand(ymd + i + "t") * (cap + 4)));
      const key = ymd + "|" + tm, mine = S().booked.includes(key);
      return { key, ymd, time: tm, type, T, coach: COACHES[Math.floor(Core.rand(ymd + i + "k") * 4)], cap, taken: taken + (mine ? 1 : 0), mine, room: Core.rand(ymd + i + "r") > .5 ? "A" : "B" };
    });
  }
  const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const startOf = c => new Date(Core.parseYmd(c.ymd).getTime() + toMin(c.time) * 6e4);
  const myClasses = () => S().booked.map(k => { const [d, tm] = k.split("|"); return dayClasses(d).find(c => c.time === tm); }).filter(c => c && startOf(c) > Date.now() - 36e5).sort((a, b) => startOf(a) - startOf(b));
  const bolts = n => `<span class="bolts">${[1, 2, 3].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
  const firstName = () => t("name");

  /* ---------- charts ---------- */
  function rings(vals) {
    const R = [54, 41, 28], cols = ["var(--accent)", "#3dd6ff", "#ff8a3d"];
    return `<svg viewBox="0 0 130 130" class="rings">${vals.map((v, i) => { const c = 2 * Math.PI * R[i];
      return `<circle cx="65" cy="65" r="${R[i]}" stroke="${cols[i]}" stroke-opacity=".16" stroke-width="10" fill="none"/><circle cx="65" cy="65" r="${R[i]}" stroke="${cols[i]}" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${(c * Math.min(v, 1)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 65 65)" class="arc"/>`; }).join("")}</svg>`;
  }
  function bars(data, labels, hi) {
    const max = Math.max(...data, 1);
    return `<div class="bars">${data.map((v, i) => `<div class="b ${i === hi ? "hi" : ""}"><span class="v">${v || ""}</span><i style="height:${Math.max(4, v / max * 100)}%"></i><small>${labels[i]}</small></div>`).join("")}</div>`;
  }
  function line(pts) {
    const w = 320, h = 120, vals = pts.map(p => p.v), min = Math.min(...vals) - 1, max = Math.max(...vals) + 1;
    const xy = pts.map((p, i) => [12 + i * (w - 24) / Math.max(1, pts.length - 1), 10 + (1 - (p.v - min) / (max - min)) * (h - 30)]);
    const d = xy.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    return `<svg viewBox="0 0 ${w} ${h}" class="line"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L${xy.at(-1)[0]} ${h - 20} L${xy[0][0]} ${h - 20}Z" fill="url(#lg)"/><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${xy.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === xy.length - 1 ? 5 : 3}" fill="${i === xy.length - 1 ? "var(--accent)" : "var(--bg)"}" stroke="var(--accent)" stroke-width="2"/>`).join("")}
      ${pts.map((p, i) => i % 2 === 0 || i === pts.length - 1 ? `<text x="${xy[i][0]}" y="${h - 4}" text-anchor="middle">${Core.date(p.d, { day: "numeric", month: "short" })}</text>` : "").join("")}</svg>`;
  }
  function qr(seed) {
    const n = 25; let cells = "";
    const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let on;
      if (finder(x, y)) { const fx = x >= n - 7 ? x - (n - 7) : x, fy = y >= n - 7 ? y - (n - 7) : y; on = fx === 0 || fy === 0 || fx === 6 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4); }
      else on = Core.rand(seed + x + "," + y) > .52;
      if (on) cells += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
    }
    return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" class="qr"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff" rx="2"/><g fill="#0b0d10">${cells}</g></svg>`;
  }

  /* ---------- screens ---------- */
  const weekStats = () => {
    const w = S().log.filter(l => Date.now() - l.at < 7 * 864e5);
    return { n: w.length, min: w.reduce((a, l) => a + l.min, 0), kcal: w.reduce((a, l) => a + l.kcal, 0) };
  };
  function classCard(c, compact) {
    const left = c.cap - c.taken, full = left <= 0 && !c.mine, past = startOf(c) < Date.now();
    return `<div class="cls ${c.mine ? "mine" : ""}" style="--c:${c.T.c}" data-act="openClass" data-k="${c.key}">
      <div class="cls-time"><b>${Core.hm(c.time)}</b><span>${c.T.dur} ${t("min")}</span></div>
      <div class="grow"><div class="row" style="gap:8px"><span class="dotc"></span><b class="ell">${L(c.T.name)}</b></div>
        <div class="muted small">${L(c.coach.name)} · ${t("room")} ${c.room}</div>
        ${compact ? "" : `<div class="spots"><i style="width:${Math.min(100, c.taken / c.cap * 100)}%"></i></div><div class="tiny muted">${full ? t("full") : c.mine ? t("youreIn") : t("spotsLeft", { n: left })}</div>`}</div>
      ${past ? `<span class="badge mute">${t("ended")}</span>` : c.mine ? `<span class="tick">${icon("check", 18, 3)}</span>` : full ? `<span class="badge mute">${t("waitlist")}</span>` : `<button class="btn sm" data-act="book" data-k="${c.key}">${t("book")}</button>`}
    </div>`;
  }

  function home() {
    const ws = weekStats(), next = myClasses()[0], today = dayClasses(Core.ymd(new Date())).filter(c => startOf(c) > Date.now());
    const h = new Date().getHours(), occ = [12, 18, 35, 48, 30, 22, 26, 34, 28, 31, 45, 70, 86, 78, 52, 24];
    const nowIdx = Math.max(0, Math.min(15, h - 6)), streak = S().streak;
    return `
      <header class="hdr"><div class="grow"><div class="muted small">${t("hey")}</div><div class="h2">${firstName()}</div></div>${Core.langChip()}<div class="streak">${icon("flame", 18)}${streak}</div></header>
      <div class="pad">
        <div class="card week">
          ${rings([ws.n / S().goal, ws.min / 240, ws.kcal / 2000])}
          <div class="grow stack" style="gap:10px">
            <div><div class="kick">${t("thisWeek")}</div></div>
            <div class="stat"><i style="background:var(--accent)"></i><b>${ws.n}/${S().goal}</b><span class="muted small">${t("workouts")}</span></div>
            <div class="stat"><i style="background:#3dd6ff"></i><b>${ws.min}</b><span class="muted small">${t("minutes")}</span></div>
            <div class="stat"><i style="background:#ff8a3d"></i><b>${ws.kcal.toLocaleString(Core.locale())}</b><span class="muted small">${t("kcal")}</span></div>
          </div>
        </div>
      </div>
      ${next ? `<section class="sec"><div class="sec-h"><h2>${t("nextClass")}</h2></div><div class="pad"><div class="next-cls" style="--c:${next.T.c}">
          <div class="row between"><span class="badge">${Core.dayLabel(next.ymd)} · ${Core.hm(next.time)}</span>${icon(next.T.ic, 26)}</div>
          <div class="h1" style="margin-top:14px">${L(next.T.name)}</div><div class="muted">${t("with")} ${L(next.coach.name)} · ${t("room")} ${next.room} · ${next.T.dur} ${t("min")}</div>
          <div class="grid2" style="margin-top:16px"><button class="btn" data-go="pass">${icon("qr", 18)}${t("checkIn")}</button><button class="btn ghost" data-act="openClass" data-k="${next.key}">${t("details")}</button></div></div></div></section>` : ""}
      <section class="sec"><div class="sec-h"><h2>${t("todayAt")}</h2><button data-go="classes">${t("schedule")}</button></div>
        ${today.length ? `<div class="pad stack">${today.slice(0, 3).map(c => classCard(c, true)).join("")}</div>` : `<div class="pad"><div class="card muted small">${t("noMoreToday")}</div></div>`}</section>
      <section class="sec pad"><div class="card">
        <div class="row between"><div><div class="kick">${t("liveOcc")}</div><div class="h2" style="margin-top:4px">${occ[nowIdx] < 40 ? t("quiet") : occ[nowIdx] < 70 ? t("moderate") : t("busy")}</div></div><div class="occ-pct">${occ[nowIdx]}%</div></div>
        <div class="occ">${occ.map((v, i) => `<i class="${i === nowIdx ? "now" : ""}" style="height:${v}%"></i>`).join("")}</div>
        <div class="row between tiny muted"><span>${Core.hm("6:00")}</span><span>${Core.hm("14:00")}</span><span>${Core.hm("21:00")}</span></div></div></section>`;
  }

  function classes() {
    const days = Array.from({ length: 7 }, (_, i) => Core.addDays(new Date(), i));
    const sel = S().day || Core.ymd(days[0]), f = S().filter;
    const list = dayClasses(sel).filter(c => f === "all" || c.type === f);
    return `${Core.header({ title: t("classes"), left: true, right: Core.langChip() })}
      <div class="hscroll week-strip" data-sx="wk">${days.map(d => { const y = Core.ymd(d), has = S().booked.some(k => k.startsWith(y));
        return `<button class="wd ${y === sel ? "on" : ""}" data-act="day" data-d="${y}"><span>${Core.date(d, { weekday: "short" })}</span><b>${d.getDate()}</b>${has ? "<i></i>" : ""}</button>`; }).join("")}</div>
      <div class="hscroll" data-sx="flt" style="margin-top:12px">${["all", ...Object.keys(TYPES)].map(k => `<button class="chip ${f === k ? "on" : ""}" data-act="filter" data-v="${k}">${k === "all" ? t("all") : L(TYPES[k].name)}</button>`).join("")}</div>
      <div class="pad stack" style="margin-top:14px">${list.length ? list.map(c => classCard(c)).join("") : `<div class="empty">${icon("calendar", 48)}<div class="h2">${t("noClasses")}</div></div>`}</div>`;
  }

  function progress() {
    const weeks = Array.from({ length: 8 }, (_, i) => 7 - i).map(w => S().log.filter(l => { const d = (Date.now() - l.at) / 864e5; return d >= w * 7 && d < (w + 1) * 7; }).length);
    const labels = weeks.map((_, i) => i === 7 ? t("now") : "−" + (7 - i) + (Core.lang === "uk" ? "т" : "w"));
    const wt = S().weight, last = wt.at(-1).v, diff = last - wt[0].v;
    const recent = [...S().log].sort((a, b) => b.at - a.at).slice(0, 4);
    return {
      body: `${Core.header({ title: t("progress"), left: true, right: Core.langChip() })}
      <div class="pad stack">
        <div class="card"><div class="row between"><div><div class="kick">${t("workoutsWk")}</div><div class="h2" style="margin-top:4px">${t("avg", { n: (weeks.reduce((a, b) => a + b, 0) / 8).toFixed(1).replace(".", Core.lang === "uk" ? "," : ".") })}</div></div>${icon("chart", 24)}</div>${bars(weeks, labels, 7)}</div>
        <div class="card"><div class="row between"><div><div class="kick">${t("weight")}</div><div class="h2" style="margin-top:4px">${String(last).replace(".", Core.lang === "uk" ? "," : ".")} ${t("kg")} <span class="delta ${diff <= 0 ? "down" : ""}">${diff <= 0 ? "↓" : "↑"} ${Math.abs(diff).toFixed(1).replace(".", Core.lang === "uk" ? "," : ".")}</span></div></div><button class="btn sm ghost" data-act="logWeight">${icon("plus", 16)}${t("add")}</button></div>${line(wt)}</div>
        <div class="kick" style="margin-top:8px">${t("prs")}</div>
        <div class="grid3 prs">${[["Squat", "Присідання", 120], ["Deadlift", "Станова", 150], ["Bench", "Жим лежачи", 85]].map(([en, uk, kg]) => `<div class="card"><b>${kg}</b><span class="tiny muted">${t("kg")} · ${Core.lang === "uk" ? uk : en}</span></div>`).join("")}</div>
        <div class="kick" style="margin-top:8px">${t("recent")}</div>
        <div class="list">${recent.map(l => `<div class="item"><span class="ic" style="color:${TYPES[l.type].c}">${icon(TYPES[l.type].ic, 19)}</span><div class="grow"><b>${L(TYPES[l.type].name)}</b><div class="muted tiny">${Core.dayLabel(new Date(l.at))} · ${l.min} ${t("min")}</div></div><span class="small">${l.kcal} ${t("kcal")}</span></div>`).join("")}</div>
      </div>`,
      dock: `<button class="btn block" data-act="logWorkout">${icon("plus", 19)}${t("logWorkout")}</button>`,
    };
  }

  function pass() {
    const plan = PLANS.find(p => p.id === S().plan), yearly = S().yearly;
    const until = Core.addDays(new Date(), 23);
    return `${Core.header({ title: t("membership"), left: true, right: Core.langChip() })}
      <div class="pad">
        <div class="pass ${S().frozen ? "frozen" : ""}">
          <div class="row between"><div class="logo-f">${logo(26)}<b>FORGE</b></div><span class="badge">${plan.name}</span></div>
          <div class="qr-wrap">${qr("member-" + plan.id)}</div>
          <div class="row between"><div><div class="tiny op">${t("member")}</div><b>${t("fullName")}</b></div><div style="text-align:right"><div class="tiny op">${S().frozen ? t("frozenTill") : t("validUntil")}</div><b>${Core.date(until, { day: "numeric", month: "short", year: "numeric" })}</b></div></div>
          <div class="tiny op scan">${S().frozen ? t("frozenMsg") : t("scanMsg")}</div>
        </div>
        <button class="toggle-row ${S().frozen ? "on" : ""}" style="margin-top:14px" data-act="freeze"><span class="ic">${icon("snow", 19)}</span><span class="grow"><b>${t("freeze")}</b><span class="muted tiny" style="display:block">${t("freezeSub")}</span></span><span class="switch"></span></button>
        <div class="row between" style="margin:26px 0 12px"><div class="h2">${t("plans")}</div><div class="seg small-seg"><button class="${!yearly ? "on" : ""}" data-act="yearly" data-v="0">${t("monthly")}</button><button class="${yearly ? "on" : ""}" data-act="yearly" data-v="1">${t("yearly")} −20%</button></div></div>
        <div class="stack">${PLANS.map(p => `<div class="plan ${p.id === S().plan ? "cur" : ""}">
          <div class="row between"><div class="row" style="gap:8px"><b class="pname">${p.name}</b>${p.hot ? `<span class="badge">${t("popularB")}</span>` : ""}</div><div class="pprice"><b>${money(yearly ? Math.round(p.m * .8) : p.m)}</b><span class="muted small">/${t("mo")}</span></div></div>
          <ul>${p.perks.map(x => `<li>${icon("check", 15, 3)}${L(x)}</li>`).join("")}</ul>
          ${p.id === S().plan ? `<div class="btn block line sm" style="pointer-events:none">${t("current")}</div>` : `<button class="btn block sm ${PLANS.indexOf(p) > PLANS.findIndex(x => x.id === S().plan) ? "" : "ghost"}" data-act="askPlan" data-id="${p.id}">${t("switchTo", { p: p.name })}</button>`}
        </div>`).join("")}</div>
        <div class="list" style="margin-top:18px">${Core.langRow()}${Core.resetRow()}</div>
      </div>`;
  }

  /* ---------- sheets & actions ---------- */
  const findClass = k => { const [d, tm] = k.split("|"); return dayClasses(d).find(c => c.time === tm); };
  function classSheet(k) {
    const c = findClass(k), left = c.cap - c.taken, past = startOf(c) < Date.now();
    return `<div class="sheet-cls" style="--c:${c.T.c}"><div class="row between"><span class="badge">${Core.dayLabel(c.ymd)} · ${Core.hm(c.time)}</span>${bolts(c.T.int)}</div>
      <div class="h1" style="margin:14px 0 6px">${L(c.T.name)}</div><p class="muted">${L(c.T.desc)}</p>
      <div class="grid3"><div class="card"><b>${c.T.dur}</b><span class="tiny muted">${t("min")}</span></div><div class="card"><b>~${c.T.kcal}</b><span class="tiny muted">${t("kcal")}</span></div><div class="card"><b>${Math.max(0, left)}/${c.cap}</b><span class="tiny muted">${t("spots")}</span></div></div>
      <div class="item card" style="margin-top:12px"><span class="coach-av">${L(c.coach.name)[0]}</span><div class="grow"><b>${L(c.coach.name)}</b><div class="muted tiny">${t("coach")} · ${t("room")} ${c.room}</div></div></div>
      <div style="margin-top:18px">${past ? "" : c.mine ? `<button class="btn block danger" data-act="unbook" data-k="${k}">${t("cancelSpot")}</button>` : left <= 0 ? `<button class="btn block ghost" data-act="fake" data-msg="waitMsg">${t("joinWait")}</button>` : `<button class="btn block" data-act="book" data-k="${k}">${t("bookSpot")}</button>`}</div></div>`;
  }
  const actions = {
    day({ d }) { Core.set(s => s.day = d); },
    filter({ v }) { Core.set(s => s.filter = v); },
    openClass({ k }, el, e) { if (e.target.closest("[data-act=book]") && e.target.closest("[data-act=book]") !== el) return; Core.sheet(() => classSheet(k)); },
    book({ k }, el, e) { e.stopPropagation(); Core.set(s => { if (!s.booked.includes(k)) s.booked.push(k); }); Core.closeSheet(); Core.toast(t("booked", { c: L(findClass(k).T.name) })); },
    unbook({ k }) { Core.set(s => s.booked = s.booked.filter(x => x !== k)); Core.closeSheet(); Core.toast(t("unbooked")); },
    yearly({ v }) { Core.set(s => s.yearly = v === "1"); },
    freeze() { Core.set(s => s.frozen = !s.frozen); Core.toast(t(S().frozen ? "frozenT" : "unfrozenT"), "snow"); },
    askPlan({ id }) {
      const p = PLANS.find(x => x.id === id);
      Core.sheet(() => `<div class="h2">${t("switchTo", { p: p.name })}?</div><p class="muted" style="margin:8px 0 18px">${t("switchSub", { price: money(S().yearly ? Math.round(p.m * .8) : p.m) })}</p>
        <div class="stack"><button class="btn block" data-act="setPlan" data-id="${id}">${t("confirm")}</button><button class="btn block ghost" data-act="__close">${t("cancel")}</button></div>`);
    },
    setPlan({ id }) { Core.closeSheet(); Core.set(s => s.plan = id); Core.toast(t("planDone", { p: PLANS.find(x => x.id === id).name })); },
    logWorkout() {
      Core.sheet(() => `<div class="h2">${t("logWorkout")}</div><div class="kick" style="margin:18px 0 10px">${t("type")}</div>
        <div class="chips">${Object.entries(TYPES).map(([k, T]) => `<button class="chip ${S().lt === k ? "on" : ""}" data-act="lt" data-v="${k}">${L(T.name)}</button>`).join("")}</div>
        <div class="kick" style="margin:18px 0 10px">${t("duration")}</div>
        <div class="chips">${[30, 45, 60, 75].map(m => `<button class="chip ${S().lm === m ? "on" : ""}" data-act="lm" data-v="${m}">${m} ${t("min")}</button>`).join("")}</div>
        <button class="btn block" style="margin-top:22px" data-act="saveWorkout">${t("save")}</button>`);
    },
    lt({ v }) { Core.set(s => s.lt = v); },
    lm({ v }) { Core.set(s => s.lm = +v); },
    saveWorkout() {
      const T = TYPES[S().lt];
      Core.closeSheet(); Core.set(s => { s.log.push({ at: Date.now(), type: s.lt, min: s.lm, kcal: Math.round(T.kcal * s.lm / T.dur) }); s.streak++; });
      Core.toast(t("logged"), "flame");
    },
    logWeight() {
      Core.sheet(() => `<div class="h2">${t("weight")}</div><p class="muted small" style="margin:6px 0 16px">${t("weightSub")}</p>
        <div class="weigh"><button class="icon-btn" data-act="wd" data-d="-0.1">${icon("minus")}</button><b>${S().wNew.toFixed(1).replace(".", Core.lang === "uk" ? "," : ".")}</b><span class="muted">${t("kg")}</span><button class="icon-btn" data-act="wd" data-d="0.1">${icon("plus")}</button></div>
        <button class="btn block" style="margin-top:20px" data-act="saveWeight">${t("save")}</button>`);
    },
    wd({ d }) { Core.set(s => s.wNew = Math.round((s.wNew + +d) * 10) / 10); },
    saveWeight() { Core.closeSheet(); Core.set(s => s.weight.push({ d: Date.now(), v: s.wNew })); Core.toast(t("saved")); },
    fake({ msg }) { Core.toast(t(msg), "info"); },
  };

  const i18n = {
    en: {
      hey: "Welcome back,", name: "Max", fullName: "Max Petrenko", thisWeek: "This week", workouts: "workouts", minutes: "active min", kcal: "kcal",
      nextClass: "Your next class", with: "with", room: "Studio", checkIn: "Check in", details: "Details", todayAt: "Today at Forge", schedule: "Schedule", noMoreToday: "No more classes today — see tomorrow's schedule.",
      liveOcc: "Club right now", quiet: "Quiet — perfect time", moderate: "Moderately busy", busy: "Peak hours",
      classes: "Classes", all: "All", noClasses: "No classes for this filter", full: "Class is full", youreIn: "You're in!", spotsLeft: "{n} spots left", ended: "Ended", waitlist: "Waitlist", book: "Book",
      spots: "spots", coach: "Coach", cancelSpot: "Cancel my spot", joinWait: "Join waitlist", waitMsg: "You're on the waitlist", bookSpot: "Book my spot", booked: "Booked: {c}", unbooked: "Spot released",
      progress: "Progress", workoutsWk: "Workouts per week", avg: "{n} on average", now: "Now", weight: "Body weight", kg: "kg", add: "Add", prs: "Personal records", recent: "Recent activity",
      logWorkout: "Log a workout", type: "Type", duration: "Duration", save: "Save", logged: "Workout logged — streak +1", weightSub: "Weigh in at the same time of day for best results.", saved: "Saved",
      membership: "Membership", member: "Member", validUntil: "Next payment", frozenTill: "Frozen · resumes", scanMsg: "Scan at the turnstile to enter", frozenMsg: "Membership is frozen — no charges while paused",
      freeze: "Freeze membership", freezeSub: "Pause for up to 30 days, e.g. while travelling", frozenT: "Membership frozen", unfrozenT: "Welcome back! Membership active",
      plans: "Plans", monthly: "Month", yearly: "Year", popularB: "Popular", mo: "mo", current: "Current plan", switchTo: "Switch to {p}", switchSub: "New price {price}/month from your next billing date.", confirm: "Confirm", planDone: "You're now on {p}",
      tHome: "Home", tClasses: "Classes", tProgress: "Progress", tPass: "Pass",
    },
    uk: {
      hey: "З поверненням,", name: "Максим", fullName: "Максим Петренко", thisWeek: "Цей тиждень", workouts: "тренувань", minutes: "активних хв", kcal: "ккал",
      nextClass: "Наступне заняття", with: "Тренер:", room: "Студія", checkIn: "Пройти", details: "Деталі", todayAt: "Сьогодні у Forge", schedule: "Розклад", noMoreToday: "Сьогодні занять більше немає — перегляньте розклад на завтра.",
      liveOcc: "Клуб зараз", quiet: "Тихо — саме час", moderate: "Помірно людно", busy: "Година пік",
      classes: "Заняття", all: "Усі", noClasses: "Немає занять за цим фільтром", full: "Місць немає", youreIn: "Ви записані!", spotsLeft: "Вільних місць: {n}", ended: "Завершено", waitlist: "Черга", book: "Записатися",
      spots: "місць", coach: "Тренер", cancelSpot: "Скасувати запис", joinWait: "Стати в чергу", waitMsg: "Ви в черзі", bookSpot: "Записатися", booked: "Записано: {c}", unbooked: "Запис скасовано",
      progress: "Прогрес", workoutsWk: "Тренувань на тиждень", avg: "У середньому {n}", now: "Зараз", weight: "Вага", kg: "кг", add: "Додати", prs: "Особисті рекорди", recent: "Остання активність",
      logWorkout: "Додати тренування", type: "Тип", duration: "Тривалість", save: "Зберегти", logged: "Тренування додано — серія +1", weightSub: "Зважуйтеся в один і той самий час доби.", saved: "Збережено",
      membership: "Абонемент", member: "Учасник", validUntil: "Наступна оплата", frozenTill: "Заморожено · до", scanMsg: "Відскануйте на турнікеті, щоб увійти", frozenMsg: "Абонемент заморожено — без списань на час паузи",
      freeze: "Заморозити абонемент", freezeSub: "Пауза до 30 днів, напр. на час подорожі", frozenT: "Абонемент заморожено", unfrozenT: "З поверненням! Абонемент активний",
      plans: "Тарифи", monthly: "Місяць", yearly: "Рік", popularB: "Популярний", mo: "міс", current: "Ваш тариф", switchTo: "Перейти на {p}", switchSub: "Нова ціна {price}/міс із наступної дати оплати.", confirm: "Підтвердити", planDone: "Ваш тариф тепер {p}",
      tHome: "Головна", tClasses: "Заняття", tProgress: "Прогрес", tPass: "Абонемент",
    },
  };

  const seed = () => {
    const types = Object.keys(TYPES), log = [];
    for (let d = 1; d < 56; d++) if (Core.rand("log" + d) > .55 || d === 1 || d === 3) { const ty = types[Math.floor(Core.rand("ty" + d) * 6)], T = TYPES[ty]; log.push({ at: Date.now() - d * 864e5, type: ty, min: T.dur, kcal: T.kcal }); }
    const tomorrow = Core.ymd(Core.addDays(new Date(), 1));
    return {
      booked: [tomorrow + "|18:45"], day: null, filter: "all", goal: 4, streak: 9, plan: "pro", yearly: false, frozen: false, lt: "hiit", lm: 45, wNew: 81.4, log,
      weight: [84.6, 84.1, 83.9, 83.2, 83.4, 82.7, 82.1, 81.8].map((v, i) => ({ d: Date.now() - (7 - i) * 7 * 864e5, v })),
    };
  };
  function logo(s) { return `<svg width="${s}" height="${s}" viewBox="0 0 64 64"><path d="M35 8 16 36h13l-4 20 21-29H33z" fill="var(--accent)"/></svg>`; }

  Core.start({
    id: "fitness", name: "Forge", home: "home", state: seed, i18n, actions,
    routes: { home, classes, progress, pass },
    tabs: [{ route: "home", icon: "home", label: "tHome" }, { route: "classes", icon: "calendar", label: "tClasses" }, { route: "progress", icon: "chart", label: "tProgress" }, { route: "pass", icon: "qr", label: "tPass" }],
    splash: () => `<div class="splash-logo">${logo(80)}<div class="h1">FORGE</div><div class="kick">Fitness Club</div></div>`,
    about: {
      kind: { en: "Fitness club app", uk: "Додаток для фітнес-клубу" },
      tagline: { en: "Everything a gym member needs: class schedule and booking, a digital pass, progress tracking and plans.", uk: "Усе, що потрібно членам клубу: розклад і запис на заняття, цифровий абонемент, прогрес і тарифи." },
      features: [
        { en: "Weekly activity rings and live club occupancy", uk: "Кільця активності за тиждень і завантаженість клубу наживо" },
        { en: "Class schedule with filters, capacity and one-tap booking", uk: "Розклад із фільтрами, кількістю місць і записом в один дотик" },
        { en: "Digital membership pass with QR, freeze and plan switching", uk: "Цифровий абонемент із QR, заморожуванням і зміною тарифу" },
        { en: "Progress charts: workouts per week, body weight, records", uk: "Графіки прогресу: тренування на тиждень, вага, рекорди" },
        { en: "English / Ukrainian, installable PWA", uk: "Англійська / українська, встановлюється як PWA" },
      ],
    },
  });
})();
