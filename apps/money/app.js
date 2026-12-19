/* Wisp — personal finance app with an AI money coach (demo).
   Expenses, monthly budgets, savings goals and tasks. The coach answers from the user's real data:
   through Claude when /api/wisp-chat is available (Netlify), otherwise with a built-in rule engine. */
(() => {
  const { icon, t, L } = Core;
  const S = () => Core.state;

  /* categorical colours: fixed order, one per category (validated palette, never cycled) */
  const CATS = [
    { id: "home", c: "#2a78d6", ic: "home", name: { en: "Housing", uk: "Житло" } },
    { id: "food", c: "#eb6834", ic: "bag", name: { en: "Groceries", uk: "Продукти" } },
    { id: "cafe", c: "#1baf7a", ic: "cup", name: { en: "Cafés & delivery", uk: "Кафе й доставка" } },
    { id: "transport", c: "#eda100", ic: "scooter", name: { en: "Transport", uk: "Транспорт" } },
    { id: "shopping", c: "#e87ba4", ic: "tag", name: { en: "Shopping", uk: "Покупки" } },
    { id: "health", c: "#008300", ic: "heart", name: { en: "Health", uk: "Здоров’я" } },
    { id: "fun", c: "#4a3aa7", ic: "sparkle", name: { en: "Fun", uk: "Розваги" } },
    { id: "subs", c: "#e34948", ic: "refresh", name: { en: "Subscriptions", uk: "Підписки" } },
  ];
  const cat = id => CATS.find(c => c.id === id);
  const FIXED = ["home", "subs"];
  const SUBS = { streambox: { name: "StreamBox", day: 3, amt: 12.99 }, musicly: { name: "Musicly", day: 8, amt: 9.99 }, fitpass: { name: "FitPass gym", day: 12, amt: 29, unused: 47 }, cloudbox: { name: "CloudBox", day: 20, amt: 2.99 } };
  const GOAL_C = ["#2a78d6", "#1baf7a", "#4a3aa7", "#eb6834"];

  /* ---------- helpers ---------- */
  const fmt = (n, d = 0) => { const s = Math.abs(n).toLocaleString(Core.locale(), { minimumFractionDigits: d, maximumFractionDigits: d }); return (n < 0 ? "−" : "") + (Core.lang === "uk" ? s + " $" : "$" + s); };
  const fmt2 = n => fmt(n, n % 1 ? 2 : 0);
  const today = () => Core.ymd(new Date());
  const mKey = (off = 0) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + off); return Core.ymd(d).slice(0, 7); };
  const dim = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
  const dom = () => new Date().getDate();
  const monthTx = (off = 0) => S().txs.filter(x => x.date.slice(0, 7) === mKey(off));
  const sum = list => list.reduce((a, x) => a + x.amt, 0);
  const byCat = list => Object.fromEntries(CATS.map(c => [c.id, sum(list.filter(x => x.cat === c.id))]));
  const savedThisMonth = () => S().goals.reduce((a, g) => a + g.log.filter(l => l.date.slice(0, 7) === mKey()).reduce((b, l) => b + l.amt, 0), 0);
  function stats() {
    const tx = monthTx(), bc = byCat(tx), spent = sum(tx), k = dim() / dom();
    const fc = Object.fromEntries(CATS.map(c => [c.id, FIXED.includes(c.id) ? Math.max(bc[c.id], S().budgets[c.id]) : bc[c.id] * k]));
    const forecast = Object.values(fc).reduce((a, b) => a + b, 0), saved = savedThisMonth();
    const lastSame = sum(monthTx(-1).filter(x => +x.date.slice(8) <= dom()));
    return { tx, bc, fc, spent, forecast, saved, left: S().income - spent - saved, free: S().income - forecast, lastSame, lastTotal: sum(monthTx(-1)) };
  }
  /* pace = how far a category is ahead of its budget for this point in the month */
  const pace = (st, id) => FIXED.includes(id) ? st.bc[id] / S().budgets[id] : st.fc[id] / S().budgets[id];
  const goalNeed = g => { const months = Math.max(1, (Core.parseYmd(g.due) - new Date()) / (30.4 * 864e5)); return Math.max(0, (g.target - g.saved) / months); };
  const md = s => Core.esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
  const dueLabel = d => d < today() ? `<span class="overdue">${t("overdue")}</span>` : Core.dayLabel(d);

  /* ---------- charts ---------- */
  const meter = (v, max, c) => `<div class="meter"><i style="width:${Math.min(100, v / max * 100).toFixed(1)}%;background:${c}"></i></div>`;
  function stackBar(bc) {
    const total = Object.values(bc).reduce((a, b) => a + b, 0) || 1;
    return `<div class="stack-bar" role="img" aria-label="${t("byCat")}">${CATS.filter(c => bc[c.id] > 0).map(c => `<i style="flex:${bc[c.id]};background:${c.c}" title="${L(c.name)}: ${fmt(bc[c.id])} (${Math.round(bc[c.id] / total * 100)}%)"></i>`).join("")}</div>`;
  }
  const ring = (v, max, c, s = 64, w = 7) => { const r = (s - w) / 2, C = 2 * Math.PI * r, p = Math.min(1, v / max); return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" class="ring"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${w}"/><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${s / 2} ${s / 2})"/></svg>`; };

  /* ---------- screens ---------- */
  const txRow = x => `<button class="item tx" data-act="txOpen" data-id="${x.id}"><span class="ic" style="color:${cat(x.cat).c}">${icon(cat(x.cat).ic, 19)}</span><div class="grow"><b class="ell">${Core.esc(L(x.note) || L(cat(x.cat).name))}</b><div class="muted tiny">${L(cat(x.cat).name)} · ${x.date === today() ? t("today") : Core.date(Core.parseYmd(x.date), { day: "numeric", month: "short" })}</div></div><b class="amt">−${fmt2(x.amt)}</b></button>`;

  function home() {
    const st = stats(), hot = CATS.filter(c => !FIXED.includes(c.id) && pace(st, c.id) > 1.1).sort((a, b) => pace(st, b.id) - pace(st, a.id))[0];
    const recent = [...S().txs].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 5);
    const openTasks = S().tasks.filter(x => !x.done).sort((a, b) => a.due.localeCompare(b.due));
    const top = CATS.filter(c => c.id !== "home").sort((a, b) => st.bc[b.id] - st.bc[a.id]).slice(0, 3);
    return `<header class="hdr"><div class="hello"><span class="muted small">${t("hi")}</span><b>Max</b></div>${Core.langChip()}<button class="icon-btn" data-go="goals" aria-label="${t("tGoals")}">${icon("bell", 20)}${openTasks.filter(x => x.due <= today()).length ? `<span class="dot">${openTasks.filter(x => x.due <= today()).length}</span>` : ""}</button></header>
      <div class="pad"><div class="balance">
        <div class="kick">${t("leftMonth", { m: Core.date(new Date(), { month: "long" }) })}</div>
        <div class="big">${fmt(st.left)}</div>
        <div class="days"><i style="width:${(dom() / dim() * 100).toFixed(1)}%"></i></div><div class="tiny dim">${t("daysLeft", { n: dim() - dom() })}</div>
        <div class="bal-row"><div><span>${t("income")}</span><b>${fmt(S().income)}</b></div><div><span>${t("spent")}</span><b>${fmt(st.spent)}</b></div><div><span>${t("toGoals")}</span><b>${fmt(st.saved)}</b></div></div>
      </div></div>
      ${hot ? `<div class="pad" style="margin-top:14px"><div class="insight"><span class="spark">${icon("sparkle", 18)}</span><div class="grow"><b>${t("insightT", { c: L(hot.name) })}</b><div class="small">${t("insightS", { f: fmt(st.fc[hot.id]), b: fmt(S().budgets[hot.id]) })}</div><button class="link" data-act="ask" data-q="${Core.esc(t("qSave"))}">${t("askWisp")} ${icon("right", 14, 2.6)}</button></div></div></div>` : ""}
      <section class="sec"><div class="sec-h"><h2>${t("budgets")}</h2><button data-go="spend">${t("seeAll")}</button></div>
        <div class="pad"><div class="list">${top.map(c => budgetRow(st, c)).join("")}</div></div></section>
      <section class="sec"><div class="sec-h"><h2>${t("goals")}</h2><button data-go="goals">${t("seeAll")}</button></div>
        <div class="hscroll" data-sx="g">${S().goals.map((g, i) => `<button class="goal-mini" data-go="goals">${ring(g.saved, g.target, GOAL_C[i % 4], 52, 6)}<div><b class="ell">${Core.esc(L(g.name))}</b><span class="muted tiny">${fmt(g.saved)} / ${fmt(g.target)}</span></div></button>`).join("")}</div></section>
      <section class="sec"><div class="sec-h"><h2>${t("recent")}</h2><button data-go="spend">${t("seeAll")}</button></div>
        <div class="pad"><div class="list">${recent.map(txRow).join("")}</div></div></section>`;
  }

  function budgetRow(st, c, edit) {
    const b = S().budgets[c.id], v = st.bc[c.id], over = v > b, p = pace(st, c.id);
    const note = over ? `<span class="warn">${icon("info", 13, 2.4)}${t("overBy", { n: fmt(v - b) })}</span>` : !FIXED.includes(c.id) && p > 1.1 ? `<span class="warn soft">${icon("info", 13, 2.4)}${t("onPace", { n: fmt(st.fc[c.id]) })}</span>` : `<span class="muted">${t("leftOf", { n: fmt(b - v) })}</span>`;
    return `<button class="item brow" ${edit ? `data-act="budgetOpen" data-id="${c.id}"` : `data-go="spend"`}><span class="ic" style="color:${c.c}">${icon(c.ic, 19)}</span><div class="grow"><div class="row between"><b>${L(c.name)}</b><span class="small"><b>${fmt(v)}</b> <span class="muted">/ ${fmt(b)}</span></span></div>${meter(v, b, c.c)}<div class="tiny">${note}</div></div></button>`;
  }

  function spend() {
    const off = S().spMonth, tx = monthTx(off), bc = byCat(tx), st = stats(), total = sum(tx);
    const f = S().fcat, list = tx.filter(x => !f || x.cat === f).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const days = [...new Set(list.map(x => x.date))];
    const delta = off === 0 && st.lastSame ? (st.spent / st.lastSame - 1) * 100 : null;
    const stView = off === 0 ? st : { ...st, bc, fc: bc };
    return `${Core.header({ title: t("tSpend"), left: true, right: Core.langChip() })}
      <div class="pad stack">
        <div class="seg"><button class="${off === 0 ? "on" : ""}" data-act="spMonth" data-v="0">${t("thisMonth")}</button><button class="${off === -1 ? "on" : ""}" data-act="spMonth" data-v="-1">${t("lastMonth")}</button></div>
        <div class="card">
          <div class="row between"><div><div class="kick">${t("spentIn", { m: Core.date(Core.parseYmd(mKey(off) + "-01"), { month: "long" }) })}</div><div class="h1" style="margin-top:4px">${fmt(total, 2)}</div></div>
            ${delta != null ? `<span class="delta ${delta > 0 ? "up" : "down"}">${delta > 0 ? "↑ +" : "↓ −"}${Math.abs(Math.round(delta))}% <span>${t("vsLast")}</span></span>` : ""}</div>
          ${stackBar(bc)}
          <div class="legend">${CATS.filter(c => bc[c.id] > 0).map(c => `<span><i style="background:${c.c}"></i>${L(c.name)} <b>${Math.round(bc[c.id] / (total || 1) * 100)}%</b></span>`).join("")}</div>
        </div>
        <div class="row between" style="margin-top:6px"><span class="kick">${t("budgets")}</span>${off === 0 ? `<span class="tiny muted">${t("tapEdit")}</span>` : ""}</div>
        <div class="list">${CATS.map(c => budgetRow(stView, c, off === 0)).join("")}</div>
        <div class="kick" style="margin-top:6px">${t("transactions")}</div>
      </div>
      <div class="hscroll chips-row" data-sx="fc"><button class="chip ${!f ? "on" : ""}" data-act="fcat" data-id="">${t("all")}</button>${CATS.map(c => `<button class="chip ${f === c.id ? "on" : ""}" data-act="fcat" data-id="${c.id}"><i class="cdot" style="background:${c.c}"></i>${L(c.name)}</button>`).join("")}</div>
      <div class="pad stack" style="margin-top:10px">${days.map(d => `<div><div class="day-h"><span>${Core.dayLabel(d)}</span><span>−${fmt2(sum(list.filter(x => x.date === d)))}</span></div><div class="list">${list.filter(x => x.date === d).map(txRow).join("")}</div></div>`).join("") || `<div class="empty">${icon("receipt", 44)}<div class="h2">${t("noTx")}</div></div>`}</div>`;
  }

  function add() {
    const a = S().add, amt = parseFloat(a.amt || "0");
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"];
    return {
      tabs: false,
      body: `${Core.header({ title: t("newExpense"), back: "home" })}
        <div class="pad">
          <div class="amount ${a.amt ? "" : "zero"}">${Core.lang === "uk" ? "" : "<span>$</span>"}${a.amt ? Core.esc(Core.lang === "uk" ? a.amt.replace(".", ",") : a.amt) : "0"}${Core.lang === "uk" ? "<span> $</span>" : ""}</div>
          <div class="seg small-seg">${[0, 1].map(d => `<button class="${a.day === d ? "on" : ""}" data-act="addDay" data-v="${d}">${t(d ? "yesterday" : "today")}</button>`).join("")}</div>
          <div class="cat-grid">${CATS.map(c => `<button class="cat-pick ${a.cat === c.id ? "on" : ""}" data-act="addCat" data-id="${c.id}" style="--c:${c.c}"><span>${icon(c.ic, 20)}</span>${L(c.name)}</button>`).join("")}</div>
          <input class="input" data-model="add.note" placeholder="${t("notePh")}" value="${Core.esc(a.note)}" maxlength="40">
          <div class="keypad">${keys.map(k => `<button data-act="key" data-k="${k}" aria-label="${k === "del" ? t("del") : k}">${k === "del" ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7z"/><path d="m12 9 5 6M17 9l-5 6"/></svg>` : k === "." ? (Core.lang === "uk" ? "," : ".") : k}</button>`).join("")}</div>
        </div>`,
      dock: `<button class="btn block" data-act="saveTx" ${amt > 0 ? "" : "disabled"}>${t("save")}${amt > 0 ? ` <span class="sub">· ${fmt2(amt)} · ${L(cat(a.cat).name)}</span>` : ""}</button>`,
    };
  }

  /* ---------- AI coach ---------- */
  let mode = "probe", busy = false, seenLen = -1;
  if (location.protocol.startsWith("http")) fetch("/api/wisp-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })
    .then(r => { mode = r.status === 422 ? "ai" : "demo"; Core.render(); }).catch(() => { mode = "demo"; Core.render(); });
  else mode = "demo";

  function ai() {
    const st = stats(), chat = S().chat;
    const chips = ["qSave", "qBudget", "qGoal", "qSubs", "qWeek"];
    return {
      body: `<header class="hdr"><div class="bot-h"><span class="bot-ava">${icon("sparkle", 20)}</span><div><b>Wisp</b><span class="tiny muted">${mode === "ai" ? "Claude · " + t("online") : mode === "demo" ? t("demoMode") : "…"}</span></div></div>${Core.langChip()}${chat.length ? `<button class="icon-btn" data-act="clearChat" aria-label="${t("clear")}">${icon("trash", 18)}</button>` : ""}</header>
        <div class="pad chat">
          <div class="msg bot">${md(t("greet", { s: fmt(st.spent), i: fmt(S().income), d: dim() - dom() }))}</div>
          ${chat.map((m, i) => `<div class="msg ${m.role}">${md(m.text)}</div>${(m.cards || []).map((c, j) => card(c, i, j)).join("")}`).join("")}
          ${busy ? `<div class="msg bot typing"><i></i><i></i><i></i></div>` : ""}
        </div>`,
      dock: `<div class="hscroll qchips" data-sx="q">${chips.map(k => `<button class="chip" data-act="ask" data-q="${Core.esc(t(k))}">${t(k)}</button>`).join("")}</div>
        <div class="composer"><input class="input chat-input" data-model="draft" placeholder="${t("askPh")}" value="${Core.esc(S().draft || "")}" maxlength="400" enterkeyhint="send"><button class="send" data-act="send" aria-label="${t("send")}">${icon("nav", 20)}</button></div>`,
    };
  }
  function card(c, i, j) {
    if (c.type === "task") return `<div class="act-card"><span class="ic">${icon("check", 18, 2.6)}</span><div class="grow"><div class="tiny muted">${t("suggTask")}</div><b>${Core.esc(L(c.title))}</b><div class="tiny muted">${t("due")}: ${Core.dayLabel(Core.ymd(Core.addDays(new Date(), c.due || 0)))}</div></div>${c.done ? `<span class="badge ok">${icon("check", 13, 3)}${t("added")}</span>` : `<button class="btn sm" data-act="cardDo" data-i="${i}" data-j="${j}">${t("addTask")}</button>`}</div>`;
    if (c.type === "budget") { const k = cat(c.cat); return `<div class="act-card"><span class="ic" style="color:${k.c}">${icon(k.ic, 18)}</span><div class="grow"><div class="tiny muted">${t("suggBudget")}</div><b>${L(k.name)}: ${fmt(S().budgets[c.cat])} → ${fmt(c.amount)}</b></div>${c.done ? `<span class="badge ok">${icon("check", 13, 3)}${t("set")}</span>` : `<button class="btn sm" data-act="cardDo" data-i="${i}" data-j="${j}">${t("apply")}</button>`}</div>`; }
    return "";
  }

  /* rule-based coach for the static demo — every answer is computed from the user's own data */
  const RX = {
    subs: /subscr|підпис/, goal: /goal|vacation|trip|laptop|lisbon|ціл|відпуст|подорож|накоп|ноутбук|лісабон/, week: /week|тижд|тижн/,
    budget: /budget|on track|limit|бюджет|укладаю|ліміт|вкладаю/, save: /sav|cut|optim|reduce|cheaper|spend less|зекон|економ|оптиміз|скорот|менше/,
    greet: /^(hi|hello|hey|привіт|вітаю|добр|хай)/,
  };
  const CAT_RX = { home: /rent|hous|utilit|оренд|житл|квартир|комунал/, food: /grocer|food|supermarket|продукт|супермаркет|їж/, cafe: /caf|coffee|takeaway|delivery|lunch|кав|кафе|доставк|обід/, transport: /taxi|transport|uber|bus|таксі|транспорт|проїзд/, shopping: /shop|cloth|buy|покуп|одяг|шопінг/, fun: /fun|cinema|movie|concert|розваг|кіно|концерт/, health: /health|pharm|doctor|здоров|аптек|лікар/ };
  function demoReply(q) {
    q = q.toLowerCase(); const st = stats(), uk = Core.lang === "uk", T = (en, u) => uk ? u : en;
    const c = Object.keys(CAT_RX).find(k => CAT_RX[k].test(q));
    if (RX.subs.test(q)) {
      const list = Object.entries(SUBS), tot = list.reduce((a, [, s]) => a + s.amt, 0), fp = SUBS.fitpass;
      return { text: T(`You pay for **${list.length} subscriptions — ${fmt2(tot)}/month**, that's **${fmt(tot * 12)} a year**:\n`, `Ви платите за **${list.length} підписки — ${fmt2(tot)} на місяць**, тобто **${fmt(tot * 12)} на рік**:\n`) + list.map(([, s]) => `• ${s.name} — ${fmt2(s.amt)}${s.unused ? T(` (no check-ins for ${s.unused} days)`, ` (не ходили ${s.unused} днів)`) : ""}`).join("\n") + T(`\n\n${fp.name} looks unused. Cancelling it saves **${fmt(fp.amt * 12)} a year**.`, `\n\n${fp.name} схоже не використовуєте. Якщо скасувати, заощадите **${fmt(fp.amt * 12)} на рік**.`),
        cards: [{ type: "task", title: { en: `Cancel ${fp.name} membership`, uk: `Скасувати абонемент ${fp.name}` }, due: 1 }] };
    }
    if (RX.goal.test(q)) {
      const stems = w => w.toLowerCase().split(/[^a-zа-яіїєґ']+/).filter(x => x.length > 3).map(x => x.slice(0, 5));
      const qs = stems(q), alias = { trip: /trip|vacation|travel|lisbon|подорож|відпуст|лісабон/, laptop: /laptop|computer|ноутбук|комп/, safety: /emergency|safety|cushion|подушк|резерв/ };
      const score = x => (alias[x.id]?.test(q) ? 5 : 0) + stems(x.name.en || x.name).concat(stems(x.name.uk || "")).filter(w => qs.includes(w)).length;
      const g = [...S().goals].sort((a, b) => score(b) - score(a) || a.due.localeCompare(b.due))[0];
      const need = goalNeed(g), free = st.free;
      return { text: T(`**${L(g.name)}**: ${fmt(g.saved)} of ${fmt(g.target)} saved (${Math.round(g.saved / g.target * 100)}%). To make it by ${Core.date(Core.parseYmd(g.due), { day: "numeric", month: "long", year: "numeric" })} you need **${fmt(need)}/month**.\n\n`, `**${L(g.name)}**: зібрано ${fmt(g.saved)} з ${fmt(g.target)} (${Math.round(g.saved / g.target * 100)} %). Щоб устигнути до ${Core.date(Core.parseYmd(g.due), { day: "numeric", month: "long", year: "numeric" })}, треба відкладати **${fmt(need)} на місяць**.\n\n`) +
        (free >= need ? T(`At the current pace you'll have about **${fmt(free)}** free this month — enough. The easiest way not to forget: an automatic transfer on payday.`, `За нинішнього темпу цього місяця залишиться близько **${fmt(free)}** — цього досить. Щоб не забувати, найпростіше налаштувати автопереказ у день зарплати.`)
          : T(`Right now you'd have about **${fmt(Math.max(0, free))}** free this month, so you're short by ${fmt(need - Math.max(0, free))}. Ask me "where can I save" — I'll find the difference.`, `Зараз цього місяця залишиться близько **${fmt(Math.max(0, free))}**, тож бракує ${fmt(need - Math.max(0, free))}. Запитайте «де зекономити» — я знайду різницю.`)),
        cards: [{ type: "task", title: { en: `Set up auto-transfer ${fmt(Math.ceil(need / 10) * 10)} → ${L(g.name)}`, uk: `Налаштувати автопереказ ${fmt(Math.ceil(need / 10) * 10)} → ${L(g.name)}` }, due: 2 }] };
    }
    if (RX.week.test(q)) {
      const d0 = Core.ymd(Core.addDays(new Date(), -6)), d1 = Core.ymd(Core.addDays(new Date(), -13));
      const w = S().txs.filter(x => x.date >= d0 && x.cat !== "home"), pw = S().txs.filter(x => x.date >= d1 && x.date < d0 && x.cat !== "home");
      const a = byCat(w), b = byCat(pw), diff = CATS.map(k => [k, a[k.id] - b[k.id]]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))[0];
      return { text: T(`Last 7 days: **${fmt(sum(w))}** (the week before: ${fmt(sum(pw))}, rent excluded).\nThe biggest change is **${L(diff[0].name)}**: ${diff[1] > 0 ? "+" : "−"}${fmt(Math.abs(diff[1]))}.`, `Останні 7 днів: **${fmt(sum(w))}** (тиждень перед тим: ${fmt(sum(pw))}, без оренди).\nНайбільше змінилася категорія **${L(diff[0].name)}**: ${diff[1] > 0 ? "+" : "−"}${fmt(Math.abs(diff[1]))}.`) };
    }
    if (RX.budget.test(q) && !RX.save.test(q)) {
      const over = CATS.filter(k => pace(st, k.id) > 1.05), ok = CATS.filter(k => pace(st, k.id) <= 1.05);
      return { text: T(`Day ${dom()} of ${dim()}. You've spent **${fmt(st.spent)}**; at this pace the month ends at **${fmt(st.forecast)}** out of ${fmt(S().income)} income.\n\n`, `${dom()}-й день із ${dim()}. Витрачено **${fmt(st.spent)}**; за такого темпу місяць закінчиться на **${fmt(st.forecast)}** при доході ${fmt(S().income)}.\n\n`) +
        (over.length ? T("Over budget or heading there:\n", "Понад бюджет або туди йде:\n") + over.map(k => `• ${L(k.name)} — ${fmt(st.bc[k.id])} / ${fmt(S().budgets[k.id])}${FIXED.includes(k.id) ? "" : T(`, forecast ${fmt(st.fc[k.id])}`, `, прогноз ${fmt(st.fc[k.id])}`)}`).join("\n") + "\n\n" : "") +
        T(`On track: ${ok.map(k => L(k.name)).join(", ")}.`, `У межах: ${ok.map(k => L(k.name)).join(", ")}.`) };
    }
    if (c && !RX.save.test(q)) {
      const k = cat(c), list = monthTx().filter(x => x.cat === c), big = [...list].sort((a, b) => b.amt - a.amt)[0];
      return { text: T(`**${L(k.name)}** this month: ${fmt2(st.bc[c])} in ${list.length} payments (budget ${fmt(S().budgets[c])}).`, `**${L(k.name)}** цього місяця: ${fmt2(st.bc[c])}, ${list.length} ${Core.plural(list.length, { en: ["payment", "payments"], uk: ["платіж", "платежі", "платежів"] })} (бюджет ${fmt(S().budgets[c])}).`) +
        (list.length ? T(` Average ${fmt2(st.bc[c] / list.length)}, the largest — ${fmt2(big.amt)} (${L(big.note)}, ${Core.dayLabel(big.date).toLowerCase()}).`, ` У середньому ${fmt2(st.bc[c] / list.length)}, найбільший — ${fmt2(big.amt)} (${L(big.note)}, ${Core.dayLabel(big.date).toLowerCase()}).`) : "") +
        (FIXED.includes(c) ? "" : T(` Month forecast: **${fmt(st.fc[c])}**.`, ` Прогноз на місяць: **${fmt(st.fc[c])}**.`)) };
    }
    if (RX.save.test(q) || c) {
      const cards = [], lines = []; let total = 0;
      const fp = SUBS.fitpass;
      lines.push(T(`• **Cancel ${fp.name}** — no check-ins for ${fp.unused} days: **${fmt(fp.amt)}/mo**`, `• **Скасувати ${fp.name}** — не ходили ${fp.unused} днів: **${fmt(fp.amt)}/міс**`)); total += fp.amt;
      cards.push({ type: "task", title: { en: `Cancel ${fp.name} membership`, uk: `Скасувати абонемент ${fp.name}` }, due: 1 });
      const vars = CATS.filter(k => !FIXED.includes(k.id) && (!c || k.id === c)).sort((a, b) => (st.fc[b.id] - S().budgets[b.id]) - (st.fc[a.id] - S().budgets[a.id]));
      for (const k of vars.slice(0, 2)) {
        const f = st.fc[k.id], b = S().budgets[k.id];
        if (f <= b * .9 && !c) continue;
        const target = Math.max(10, Math.floor(Math.min(f * .75, Math.max(b, f * .6)) / 10) * 10), save = Math.max(0, f - target);
        const tip = { cafe: T("make coffee at home on weekdays and keep delivery for weekends", "робити каву вдома в будні, а доставку лишити на вихідні"), food: T("plan meals for the week and shop with a list", "планувати меню на тиждень і ходити в магазин зі списком"), shopping: T("use a 24-hour rule for anything over $50", "правило 24 годин для покупок понад $50"), transport: T("swap short taxi rides for the monthly pass you already pay for", "замінити короткі поїздки на таксі проїзним, за який ви вже платите"), fun: T("pick one paid outing a week", "одна платна розвага на тиждень"), health: T("compare pharmacy prices in an app", "порівнювати ціни в аптеках через застосунок") }[k.id];
        lines.push(T(`• **${L(k.name)}**: heading for ${fmt(f)} (budget ${fmt(b)}). A limit of ${fmt(target)} — ${tip}: **${fmt(save)}/mo**`, `• **${L(k.name)}**: прогноз ${fmt(f)} (бюджет ${fmt(b)}). Ліміт ${fmt(target)} — ${tip}: **${fmt(save)}/міс**`)); total += save;
        if (target !== b) cards.push({ type: "budget", cat: k.id, amount: target });
      }
      const g = [...S().goals].sort((a, b) => a.due.localeCompare(b.due))[0], months = total > 0 ? Math.max(1, Math.round((g.target - g.saved) / total)) : 0;
      return { text: T(`Here's where I see real savings:\n`, `Ось де бачу реальну економію:\n`) + lines.join("\n") + T(`\n\nTogether that's about **${fmt(total)}/month (${fmt(total * 12)} a year)**${months ? ` — enough to finish “${L(g.name)}” in ~${months} ${Core.plural(months, { en: ["month", "months"], uk: ["місяць", "місяці", "місяців"] })}` : ""}. Want me to add these as tasks and budgets?`, `\n\nРазом це близько **${fmt(total)} на місяць (${fmt(total * 12)} на рік)**${months ? ` — цього досить, щоб закрити ціль «${L(g.name)}» за ~${months} ${Core.plural(months, { en: ["month", "months"], uk: ["місяць", "місяці", "місяців"] })}` : ""}. Додати це як задачі й ліміти?`), cards };
    }
    if (RX.greet.test(q)) return { text: T("Hi Max! Ask me where you can save, whether you're on budget, or how to reach a goal sooner.", "Привіт, Максе! Запитайте, де можна зекономити, чи вкладаєтесь у бюджет або як швидше досягти цілі.") };
    return { text: T("In demo mode I understand questions about **savings, budgets, subscriptions, goals, this week** and individual categories (e.g. “cafés”, “taxi”). Try one of the buttons below.", "У демо-режимі я розумію запитання про **економію, бюджети, підписки, цілі, цей тиждень** та окремі категорії (наприклад, «кафе», «таксі»). Спробуйте кнопки нижче.") };
  }

  function context() {
    const st = stats(), en = n => "$" + (Math.round(n * 100) / 100);
    return [`Today: ${today()} (day ${dom()} of ${dim()}). Monthly income ${en(S().income)}. Spent this month ${en(st.spent)}; saved to goals ${en(st.saved)}; forecast month spend ${en(st.forecast)}; last month total ${en(st.lastTotal)}, last month by this day ${en(st.lastSame)}.`,
      "Categories this month (spent / budget / forecast):", ...CATS.map(c => `- ${c.id} (${c.name.en}): ${en(st.bc[c.id])} / ${en(S().budgets[c.id])} / ${en(st.fc[c.id])}`),
      "Subscriptions: " + Object.values(SUBS).map(s => `${s.name} ${en(s.amt)}/mo${s.unused ? ` (no gym check-ins for ${s.unused} days)` : ""}`).join("; "),
      "Goals: " + S().goals.map(g => `${g.name.en || g.name}: saved ${en(g.saved)} of ${en(g.target)}, due ${g.due}, needs ${en(goalNeed(g))}/mo`).join("; "),
      "Open tasks: " + (S().tasks.filter(x => !x.done).map(x => `${x.title.en || x.title} (due ${x.due})`).join("; ") || "none"),
      "Recent transactions: " + [...S().txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 25).map(x => `${x.date} ${x.cat} ${en(x.amt)} ${x.note.en || x.note}`).join("; "),
    ].join("\n").slice(0, 6000);
  }

  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    Core.set(s => { s.chat.push({ role: "user", text: q }); s.draft = ""; });
    busy = true; Core.render();
    let res;
    if (mode === "ai") {
      try {
        const r = await fetch("/api/wisp-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: Core.lang, context: context(), messages: S().chat.slice(-16).map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })) }) });
        const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error);
        res = { text: d.reply || "…", cards: (d.cards || []).filter(c => (c.type === "task" && c.title) || (c.type === "budget" && cat(c.cat) && c.amount > 0)) };
      } catch { mode = "demo"; }
    }
    if (!res) { await new Promise(r => setTimeout(r, 650 + Math.random() * 500)); res = demoReply(q); }
    busy = false;
    Core.set(s => s.chat.push({ role: "bot", text: res.text, cards: res.cards || [] }));
  }

  function goals() {
    const tasks = S().tasks, open = tasks.filter(x => !x.done).sort((a, b) => a.due.localeCompare(b.due)), done = tasks.filter(x => x.done);
    const taskRow = x => { const g = S().goals.find(g => g.id === x.goal); return `<div class="item task ${x.done ? "on" : ""}"><button class="check ${x.done ? "on" : ""}" data-act="taskToggle" data-id="${x.id}" aria-label="${t("done")}">${icon("check", 15, 3)}</button><div class="grow"><b>${Core.esc(L(x.title))}</b><div class="tiny muted">${x.done ? t("doneL") : dueLabel(x.due)}${g ? ` · ${Core.esc(L(g.name))}` : ""}</div></div><button class="icon-btn sm" data-act="taskDel" data-id="${x.id}" aria-label="${t("del")}">${icon("x", 15)}</button></div>`; };
    return `${Core.header({ title: t("tGoalsT"), left: true, right: Core.langChip() })}
      <div class="pad stack">
        ${S().goals.map((g, i) => `<div class="card goal"><div class="ring-box">${ring(g.saved, g.target, GOAL_C[i % 4], 76, 8)}<span>${Math.round(g.saved / g.target * 100)}%</span></div>
          <div class="grow"><b>${Core.esc(L(g.name))}</b><div class="small"><b>${fmt(g.saved)}</b> <span class="muted">${t("of")} ${fmt(g.target)}</span></div><div class="tiny muted">${g.saved >= g.target ? t("reached") : t("needMo", { n: fmt(goalNeed(g)), d: Core.date(Core.parseYmd(g.due), { month: "short", year: "numeric" }) })}</div></div>
          <button class="btn sm" data-act="goalOpen" data-id="${g.id}" ${g.saved >= g.target ? "disabled" : ""}>${icon("plus", 15, 2.6)}${t("addMoney")}</button></div>`).join("")}
        <button class="btn line block" data-act="newGoal">${icon("plus", 18)}${t("newGoal")}</button>
        <div class="row between" style="margin-top:10px"><span class="kick">${t("tasks")} · ${open.length}</span><button class="link" data-act="newTask">${icon("plus", 14, 2.6)} ${t("addTask")}</button></div>
        <div class="list">${open.map(taskRow).join("") || `<div class="item muted small">${t("noTasks")}</div>`}</div>
        ${done.length ? `<button class="kick done-h" data-act="toggleDone">${t("completed")} · ${done.length} ${icon(S().showDone ? "down" : "right", 14, 2.4)}</button>${S().showDone ? `<div class="list">${done.map(taskRow).join("")}</div>` : ""}` : ""}
        <div class="card row tip"><span class="spark">${icon("sparkle", 18)}</span><div class="grow small">${t("tipGoals")}</div><button class="btn sm ghost" data-act="ask" data-q="${Core.esc(t("qGoal"))}">${t("askWisp")}</button></div>
        <div class="list" style="margin-top:6px">${Core.langRow()}${Core.resetRow()}</div>
      </div>`;
  }

  /* ---------- sheets ---------- */
  const sheetTx = id => () => { const x = S().txs.find(x => x.id === id); if (!x) return ""; const c = cat(x.cat); return `<div class="tx-sheet"><span class="ic big" style="color:${c.c}">${icon(c.ic, 26)}</span><div class="h1">−${fmt2(x.amt)}</div><div class="muted">${Core.esc(L(x.note) || L(c.name))}</div>
      <div class="list" style="margin-top:18px;text-align:left"><div class="item"><span class="grow muted">${t("category")}</span><b>${L(c.name)}</b></div><div class="item"><span class="grow muted">${t("date")}</span><b>${Core.dayLabel(x.date)}, ${Core.hm(x.time)}</b></div></div>
      <div class="grid2" style="margin-top:16px"><button class="btn danger" data-act="delTx" data-id="${x.id}">${icon("trash", 17)}${t("del")}</button><button class="btn ghost" data-act="__close">${t("close")}</button></div></div>`; };
  const sheetBudget = id => () => { const c = cat(id), v = S().bEdit; return `<div class="h2">${t("budgetFor", { c: L(c.name) })}</div><p class="muted small" style="margin-top:4px">${t("budgetHint", { n: fmt(stats().bc[id]) })}</p>
      <div class="stepper"><button data-act="bStep" data-d="-10">${icon("minus", 20)}</button><b>${fmt(v)}</b><button data-act="bStep" data-d="10">${icon("plus", 20)}</button></div>
      <div class="chips" style="justify-content:center">${[-50, -20, 20, 50].map(d => `<button class="chip" data-act="bStep" data-d="${d}">${d > 0 ? "+" : "−"}${fmt(Math.abs(d))}</button>`).join("")}</div>
      <button class="btn block" style="margin-top:18px" data-act="bSave" data-id="${id}">${t("save")}</button>`; };
  const sheetGoal = id => () => { const g = S().goals.find(g => g.id === id); return `<div class="h2">${t("addTo", { g: Core.esc(L(g.name)) })}</div><p class="muted small" style="margin-top:4px">${t("goalLeft", { n: fmt(g.target - g.saved) })}</p>
      <div class="chips amounts">${[25, 50, 100, 250].map(n => `<button class="chip" data-act="goalAdd" data-id="${g.id}" data-n="${n}">+${fmt(n)}</button>`).join("")}<button class="chip" data-act="goalAdd" data-id="${g.id}" data-n="${Math.ceil(goalNeed(g))}">${t("monthly")} ${fmt(Math.ceil(goalNeed(g)))}</button></div>`; };
  const sheetNewGoal = () => { const n = S().ng; return `<div class="h2">${t("newGoal")}</div>
      <div class="field" style="margin-top:14px"><label>${t("goalName")}</label><input class="input" data-model="ng.name" placeholder="${t("goalNamePh")}" value="${Core.esc(n.name)}" maxlength="30"></div>
      <div class="kick" style="margin:16px 0 8px">${t("target")}</div><div class="chips">${[500, 1000, 2500, 5000, 10000].map(v => `<button class="chip ${n.target === v ? "on" : ""}" data-act="ngTarget" data-v="${v}">${fmt(v)}</button>`).join("")}</div>
      <div class="kick" style="margin:16px 0 8px">${t("by")}</div><div class="chips">${[3, 6, 12, 24].map(v => `<button class="chip ${n.months === v ? "on" : ""}" data-act="ngMonths" data-v="${v}">${v} ${Core.plural(v, { en: ["month", "months"], uk: ["місяць", "місяці", "місяців"] })}</button>`).join("")}</div>
      <p class="small muted" style="margin-top:14px">${t("thatIs", { n: fmt(n.target / n.months) })}</p>
      <button class="btn block" style="margin-top:12px" data-act="ngSave">${t("create")}</button>`; };
  const sheetNewTask = () => { const n = S().nt; return `<div class="h2">${t("newTask")}</div>
      <div class="field" style="margin-top:14px"><input class="input" data-model="nt.title" placeholder="${t("taskPh")}" value="${Core.esc(n.title)}" maxlength="60"></div>
      <div class="kick" style="margin:16px 0 8px">${t("due")}</div><div class="chips">${[[0, "today"], [1, "tomorrow"], [7, "inWeek"], [30, "inMonth"]].map(([d, k]) => `<button class="chip ${n.due === d ? "on" : ""}" data-act="ntDue" data-v="${d}">${t(k)}</button>`).join("")}</div>
      <div class="kick" style="margin:16px 0 8px">${t("forGoal")}</div><div class="chips"><button class="chip ${!n.goal ? "on" : ""}" data-act="ntGoal" data-v="">${t("noGoal")}</button>${S().goals.map(g => `<button class="chip ${n.goal === g.id ? "on" : ""}" data-act="ntGoal" data-v="${g.id}">${Core.esc(L(g.name))}</button>`).join("")}</div>
      <button class="btn block" style="margin-top:18px" data-act="ntSave">${t("addTask")}</button>`; };

  /* ---------- actions ---------- */
  const addTask = (title, due = 0, goal = null) => Core.set(s => s.tasks.push({ id: Core.uid(), title, due: Core.ymd(Core.addDays(new Date(), due)), goal, done: false }));
  const actions = {
    ask({ q }) { Core.go("ai"); ask(q); },
    send() { ask(S().draft || ""); },
    clearChat() { Core.set(s => s.chat = []); },
    cardDo({ i, j }) {
      const c = S().chat[i].cards[j]; if (c.done) return;
      if (c.type === "task") { addTask(c.title, c.due || 0); Core.toast(t("taskAdded")); }
      if (c.type === "budget") { Core.set(s => s.budgets[c.cat] = c.amount); Core.toast(t("budgetSet", { c: L(cat(c.cat).name), n: fmt(c.amount) })); }
      Core.set(s => s.chat[i].cards[j].done = true);
    },
    key({ k }) {
      Core.set(s => {
        let a = s.add.amt;
        if (k === "del") a = a.slice(0, -1);
        else if (k === ".") { if (!a.includes(".")) a = (a || "0") + "."; }
        else if (!(a.includes(".") && a.split(".")[1].length >= 2) && a.replace(".", "").length < 7) a = a === "0" ? k : a + k;
        s.add.amt = a;
      });
    },
    addCat({ id }) { Core.set(s => s.add.cat = id); },
    addDay({ v }) { Core.set(s => s.add.day = +v); },
    saveTx() {
      const a = S().add, amt = Math.round(parseFloat(a.amt) * 100) / 100; if (!(amt > 0)) return;
      const d = new Date(); Core.set(s => { s.txs.push({ id: Core.uid(), amt, cat: a.cat, note: a.note.trim(), date: Core.ymd(Core.addDays(d, -a.day)), time: `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` }); s.add = { amt: "", cat: a.cat, note: "", day: 0 }; });
      const st = stats(), c = cat(a.cat), p = st.bc[c.id] / S().budgets[c.id];
      Core.toast(p > 1 ? t("savedOver", { c: L(c.name), p: Math.round(p * 100) }) : t("savedTx", { n: fmt2(amt) }), p > 1 ? "info" : "check");
      Core.go("home");
    },
    spMonth({ v }) { Core.set(s => s.spMonth = +v); },
    fcat({ id }) { Core.set(s => s.fcat = id || null); },
    txOpen({ id }) { Core.sheet(sheetTx(id)); },
    delTx({ id }) { Core.set(s => s.txs = s.txs.filter(x => x.id !== id)); Core.closeSheet(); Core.toast(t("deleted"), "trash"); },
    budgetOpen({ id }) { Core.state.bEdit = S().budgets[id]; Core.sheet(sheetBudget(id)); },
    bStep({ d }) { Core.set(s => s.bEdit = Math.max(10, s.bEdit + +d)); },
    bSave({ id }) { Core.set(s => s.budgets[id] = s.bEdit); Core.closeSheet(); Core.toast(t("budgetSet", { c: L(cat(id).name), n: fmt(S().budgets[id]) })); },
    goalOpen({ id }) { Core.sheet(sheetGoal(id)); },
    goalAdd({ id, n }) {
      Core.set(s => { const g = s.goals.find(g => g.id === id), v = Math.min(+n, g.target - g.saved); g.saved += v; g.log.push({ date: today(), amt: v }); });
      Core.closeSheet(); const g = S().goals.find(g => g.id === id);
      Core.toast(g.saved >= g.target ? t("goalDone", { g: L(g.name) }) : t("goalAdded", { n: fmt(+n) }), g.saved >= g.target ? "trophy" : "check");
    },
    newGoal() { Core.state.ng = { name: "", target: 1000, months: 6 }; Core.sheet(sheetNewGoal); },
    ngTarget({ v }) { Core.set(s => s.ng.target = +v); },
    ngMonths({ v }) { Core.set(s => s.ng.months = +v); },
    ngSave() {
      const n = S().ng; if (!n.name.trim()) return Core.toast(t("nameFirst"), "info");
      Core.set(s => { const d = new Date(); d.setMonth(d.getMonth() + n.months); s.goals.push({ id: Core.uid(), name: n.name.trim(), target: n.target, saved: 0, due: Core.ymd(d), log: [] }); });
      Core.closeSheet(); Core.toast(t("goalCreated"), "trophy");
    },
    newTask() { Core.state.nt = { title: "", due: 1, goal: null }; Core.sheet(sheetNewTask); },
    ntDue({ v }) { Core.set(s => s.nt.due = +v); },
    ntGoal({ v }) { Core.set(s => s.nt.goal = v || null); },
    ntSave() { const n = S().nt; if (!n.title.trim()) return Core.toast(t("nameFirst"), "info"); addTask(n.title.trim(), n.due, n.goal); Core.closeSheet(); Core.toast(t("taskAdded")); },
    taskToggle({ id }) { Core.set(s => { const x = s.tasks.find(x => x.id === id); x.done = !x.done; }); if (S().tasks.find(x => x.id === id).done) Core.toast(t("niceJob")); },
    taskDel({ id }) { Core.set(s => s.tasks = s.tasks.filter(x => x.id !== id)); },
    toggleDone() { Core.set(s => s.showDone = !s.showDone); },
  };

  const i18n = {
    en: {
      hi: "Hi,", leftMonth: "Left for {m}", daysLeft: "{n} days to go", income: "Income", spent: "Spent", toGoals: "To goals",
      insightT: "{c} is running ahead of budget", insightS: "At this pace: {f} vs a {b} budget.", askWisp: "Ask Wisp", budgets: "Budgets", seeAll: "See all", goals: "Goals", recent: "Recent",
      overBy: "Over by {n}", onPace: "Heading for {n}", leftOf: "{n} left",
      tSpend: "Spending", thisMonth: "This month", lastMonth: "Last month", spentIn: "Spent in {m}", vsLast: "vs last month", byCat: "Spending by category", tapEdit: "Tap to edit a budget",
      transactions: "Transactions", all: "All", noTx: "No transactions",
      newExpense: "New expense", yesterday: "Yesterday", notePh: "What was it? (optional)", del: "Delete", save: "Save", savedTx: "Saved: {n}", savedOver: "{c} is at {p}% of budget",
      online: "online", demoMode: "Demo mode", clear: "Clear chat", askPh: "Ask about your money…", send: "Send",
      greet: "Hi Max! I'm **Wisp**, your money coach. This month you've spent **{s}** of **{i}**, with {d} days to go. I can find savings, check budgets or plan a goal — what shall we look at?",
      qSave: "Where can I save?", qBudget: "Am I on budget?", qGoal: "Plan my trip savings", qSubs: "Check my subscriptions", qWeek: "How was this week?",
      suggTask: "Suggested task", suggBudget: "Suggested budget", due: "Due", added: "Added", set: "Set", addTask: "Add task", apply: "Apply",
      taskAdded: "Task added", budgetSet: "{c} budget: {n}",
      tGoalsT: "Goals & tasks", of: "of", reached: "Goal reached!", needMo: "{n}/month to finish by {d}", addMoney: "Add", newGoal: "New goal",
      tasks: "Tasks", noTasks: "Nothing to do — nice!", completed: "Completed", doneL: "Done", overdue: "Overdue", tipGoals: "Wisp can turn a goal into a monthly plan and tasks.",
      category: "Category", date: "Date", deleted: "Transaction deleted", budgetFor: "{c} budget", budgetHint: "Spent so far this month: {n}",
      addTo: "Add to “{g}”", goalLeft: "{n} to go", monthly: "Monthly", goalAdded: "{n} added", goalDone: "“{g}” reached! 🎉",
      goalName: "Name", goalNamePh: "e.g. New bike", target: "Target", by: "Deadline", thatIs: "That's about {n} a month.", create: "Create goal", goalCreated: "Goal created", nameFirst: "Enter a name first",
      newTask: "New task", taskPh: "e.g. Call the bank about fees", inWeek: "In a week", inMonth: "In a month", forGoal: "For a goal", noGoal: "None", niceJob: "Nice job!",
      tHome: "Home", tSpendS: "Spending", tAdd: "Add", tAI: "Coach", tGoals: "Goals",
    },
    uk: {
      hi: "Привіт,", leftMonth: "Залишок на {m}", daysLeft: "до кінця місяця: {n} дн.", income: "Дохід", spent: "Витрачено", toGoals: "На цілі",
      insightT: "{c}: витрати випереджають бюджет", insightS: "За такого темпу: {f} при бюджеті {b}.", askWisp: "Запитати Wisp", budgets: "Бюджети", seeAll: "Усі", goals: "Цілі", recent: "Останні",
      overBy: "Перевищено на {n}", onPace: "Прогноз {n}", leftOf: "Залишилось {n}",
      tSpend: "Витрати", thisMonth: "Цей місяць", lastMonth: "Минулий місяць", spentIn: "Витрачено: {m}", vsLast: "до минулого", byCat: "Витрати за категоріями", tapEdit: "Торкніться, щоб змінити бюджет",
      transactions: "Операції", all: "Усі", noTx: "Операцій немає",
      newExpense: "Нова витрата", yesterday: "Учора", notePh: "На що? (необов’язково)", del: "Видалити", save: "Зберегти", savedTx: "Збережено: {n}", savedOver: "{c}: {p} % бюджету",
      online: "онлайн", demoMode: "Демо-режим", clear: "Очистити чат", askPh: "Запитайте про ваші гроші…", send: "Надіслати",
      greet: "Привіт, Максе! Я **Wisp**, ваш фінансовий помічник. Цього місяця ви витратили **{s}** із **{i}**, до кінця місяця {d} дн. Можу знайти, де зекономити, перевірити бюджети або розписати план для цілі. З чого почнемо?",
      qSave: "Де можна зекономити?", qBudget: "Чи вкладаюсь у бюджет?", qGoal: "План накопичень на подорож", qSubs: "Перевір мої підписки", qWeek: "Як минув тиждень?",
      suggTask: "Пропонована задача", suggBudget: "Пропонований бюджет", due: "Термін", added: "Додано", set: "Встановлено", addTask: "Додати задачу", apply: "Застосувати",
      taskAdded: "Задачу додано", budgetSet: "Бюджет «{c}»: {n}",
      tGoalsT: "Цілі й задачі", of: "з", reached: "Ціль досягнуто!", needMo: "{n} на місяць, щоб устигнути до {d}", addMoney: "Додати", newGoal: "Нова ціль",
      tasks: "Задачі", noTasks: "Усе зроблено!", completed: "Виконані", doneL: "Виконано", overdue: "Прострочено", tipGoals: "Wisp розпише ціль на щомісячний план і задачі.",
      category: "Категорія", date: "Дата", deleted: "Операцію видалено", budgetFor: "Бюджет «{c}»", budgetHint: "Цього місяця вже витрачено: {n}",
      addTo: "Поповнити «{g}»", goalLeft: "Залишилось {n}", monthly: "Щомісячно", goalAdded: "Додано {n}", goalDone: "Ціль «{g}» досягнуто! 🎉",
      goalName: "Назва", goalNamePh: "Наприклад, новий велосипед", target: "Сума", by: "Термін", thatIs: "Це приблизно {n} на місяць.", create: "Створити ціль", goalCreated: "Ціль створено", nameFirst: "Спершу введіть назву",
      newTask: "Нова задача", taskPh: "Наприклад, з’ясувати в банку про комісії", inWeek: "За тиждень", inMonth: "За місяць", forGoal: "До цілі", noGoal: "Без цілі", niceJob: "Чудово!",
      tHome: "Головна", tSpendS: "Витрати", tAdd: "Додати", tAI: "Помічник", tGoals: "Цілі",
    },
  };

  /* ---------- demo data: ~6 weeks of realistic spending relative to today ---------- */
  function seed() {
    const txs = [], N = (en, uk) => ({ en, uk }), R = k => Core.rand(k);
    const push = (d, cat, amt, note, k) => txs.push({ id: "S" + txs.length, cat, amt: Math.round(amt * 100) / 100, note, date: Core.ymd(d), time: `${8 + Math.floor(R(k + "h") * 13)}:${String(Math.floor(R(k + "m") * 60)).padStart(2, "0")}` });
    const first = new Date(); first.setDate(1); first.setMonth(first.getMonth() - 1);
    for (let k = Math.round((new Date() - first) / 864e5); k >= 0; k--) {
      const d = Core.addDays(new Date(), -k), day = d.getDate(), key = Core.ymd(d);
      if (day === 1) push(d, "home", 850, N("Rent", "Оренда"), key + "r");
      if (day === 5) push(d, "home", 58 + R(key) * 20, N("Utilities", "Комунальні послуги"), key + "u");
      if (day === 2) push(d, "transport", 25, N("Monthly transit pass", "Проїзний на місяць"), key + "p");
      for (const [id, s] of Object.entries(SUBS)) if (day === s.day) push(d, "subs", s.amt, s.name, key + id);
      if (R(key + "g") < .42) push(d, "food", 18 + R(key + "ga") * 56, R(key + "gn") < .6 ? N("FreshMart", "ФрешМаркет") : N("Farmers market", "Ринок"), key + "g");
      if (R(key + "c") < .64) push(d, "cafe", 3.2 + R(key + "ca") * 4.6, R(key + "cn") < .7 ? N("Coffee to go", "Кава з собою") : N("Bakery", "Пекарня"), key + "c");
      if (R(key + "d") < .14) push(d, "cafe", 14 + R(key + "da") * 16, N("Food delivery", "Доставка їжі"), key + "d");
      if (R(key + "t") < .26) push(d, "transport", 6 + R(key + "ta") * 10, N("Taxi", "Таксі"), key + "t");
      if (R(key + "s") < .09) push(d, "shopping", 25 + R(key + "sa") * 95, R(key + "sn") < .5 ? N("Clothes", "Одяг") : N("Home goods", "Товари для дому"), key + "s");
      if (R(key + "f") < .11) push(d, "fun", 12 + R(key + "fa") * 30, R(key + "fn") < .5 ? N("Cinema", "Кіно") : N("Concert tickets", "Квитки на концерт"), key + "f");
      if (R(key + "h") < .05) push(d, "health", 8 + R(key + "ha") * 22, N("Pharmacy", "Аптека"), key + "h");
    }
    const inM = m => { const d = new Date(); d.setMonth(d.getMonth() + m); return Core.ymd(d); };
    return {
      income: 3200, txs, spMonth: 0, fcat: null, draft: "", chat: [], showDone: false, bEdit: 0, ng: null, nt: null,
      add: { amt: "", cat: "cafe", note: "", day: 0 },
      budgets: { home: 920, food: 400, cafe: 90, transport: 110, shopping: 200, health: 60, fun: 120, subs: 60 },
      goals: [
        { id: "trip", name: N("Trip to Lisbon", "Подорож до Лісабона"), target: 1800, saved: 640, due: inM(6), log: [{ date: today(), amt: 150 }] },
        { id: "laptop", name: N("New laptop", "Новий ноутбук"), target: 1400, saved: 980, due: inM(3), log: [] },
        { id: "safety", name: N("Emergency fund", "Фінансова подушка"), target: 5000, saved: 2150, due: inM(12), log: [] },
      ],
      tasks: [
        { id: "t1", title: N("Move $200 to the emergency fund", "Переказати $200 у фінансову подушку"), due: inM(0), goal: "safety", done: false },
        { id: "t2", title: N("Compare internet providers", "Порівняти інтернет-провайдерів"), due: Core.ymd(Core.addDays(new Date(), 3)), goal: null, done: false },
        { id: "t3", title: N("Sell old headphones", "Продати старі навушники"), due: Core.ymd(Core.addDays(new Date(), 6)), goal: "laptop", done: false },
        { id: "t4", title: N("Set monthly budgets", "Налаштувати місячні бюджети"), due: Core.ymd(Core.addDays(new Date(), -2)), goal: null, done: true },
      ],
    };
  }

  function logo(s) {
    return `<svg width="${s}" height="${s}" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#4f46e5"/><path d="M14 40c6-14 12-14 18-4s12 10 18-4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="22" r="5" fill="#5ee0b0"/></svg>`;
  }

  /* Enter sends a chat message */
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches?.(".chat-input")) { e.preventDefault(); actions.send(); } });

  Core.start({
    id: "money", name: "Wisp", home: "home", state: seed, i18n, actions,
    routes: { home, spend, add, ai, goals },
    tabs: [{ route: "home", icon: "home", label: "tHome" }, { route: "spend", icon: "chart", label: "tSpendS" }, { route: "add", icon: "plus", label: "tAdd" }, { route: "ai", icon: "sparkle", label: "tAI" }, { route: "goals", icon: "trophy", label: "tGoals", badge: () => S().tasks.filter(x => !x.done && x.due <= today()).length || "" }],
    after(name) {
      if (name !== "ai") { seenLen = -1; return; }
      const n = S().chat.length + (busy ? .5 : 0);
      if (n !== seenLen) { seenLen = n; const sc = document.querySelector("#app .scroll"); if (sc) sc.scrollTop = sc.scrollHeight; }
    },
    splash: () => `<div class="splash-logo">${logo(84)}<div class="h1">Wisp</div><div class="kick">Money · Goals · AI coach</div></div>`,
    about: {
      kind: { en: "Personal finance app with an AI coach", uk: "Фінансовий менеджер з AI-помічником" },
      tagline: { en: "Track spending in two taps, keep budgets on pace, save for goals — and ask the AI coach where your money goes.", uk: "Записуйте витрати у два дотики, тримайте бюджети в межах, збирайте на цілі — і питайте AI-помічника, куди йдуть гроші." },
      features: [
        { en: "AI coach answers from your real numbers: savings plan, budget check, subscriptions, goal plan", uk: "AI-помічник відповідає з ваших цифр: план економії, бюджети, підписки, план для цілі" },
        { en: "Its suggestions become tasks and budget limits in one tap", uk: "Його поради стають задачами й лімітами в один дотик" },
        { en: "Quick expense entry with keypad and categories", uk: "Швидке додавання витрати: клавіатура й категорії" },
        { en: "Budgets with month-end forecast, spending breakdown, this vs last month", uk: "Бюджети з прогнозом на кінець місяця, структура витрат, порівняння з минулим" },
        { en: "Savings goals with progress, and a to-do list linked to goals", uk: "Цілі накопичень із прогресом і список задач, прив’язаних до цілей" },
      ],
    },
  });
})();
