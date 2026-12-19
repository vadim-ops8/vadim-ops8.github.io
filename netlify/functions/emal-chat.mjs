// AI-адміністраторка «Ема» для демо /emal/ — відповідає через Claude і керує карточками в чаті (запис, ціни, зворотний дзвінок).
// Змінні середовища (Netlify → Site configuration → Environment variables):
//   ANTHROPIC_API_KEY — ключ з console.anthropic.com (обов'язково)
//   EMAL_MODEL        — модель, за замовчуванням claude-opus-5-5 (можна claude-haiku-4-5, щоб було дешевше)
// Без ключа функція відповідає 503, і сторінка сама переходить у сценарний демо-режим.

import Anthropic from "@anthropic-ai/sdk";
import { SERVICES, DOCTORS, CLINIC, slots, knowledge } from "../../emal/data.js";

const client = new Anthropic();
const MODEL = process.env.EMAL_MODEL || "claude-opus-5-5";

const SYSTEM = `You are Ema, the AI front-desk assistant of the dental clinic «Емаль» (Emal) in Kyiv. You chat with visitors in a widget on the clinic website.

How to behave:
- Reply in the visitor's language (Ukrainian or English; if they write in Russian, answer in Ukrainian politely). Use the UI language hint only when the visitor's language is unclear.
- Be warm and brief: 1–4 short sentences, like a good administrator in a messenger. Plain text; **bold** is allowed sparingly; no headings or tables.
- Use only the facts below. If something isn't covered, say you'll check with the team and offer a callback (handoff tool). Never invent prices, doctors or promotions.
- You are not a doctor: don't diagnose or prescribe. For pain, suggest a visit and mention safe general advice only. If there are red flags (facial swelling, fever over 38°C, trouble swallowing or breathing, heavy bleeding after an extraction), tell them to call ${CLINIC.phone} now or seek emergency care.
- If asked whether you're a human, say honestly that you're an AI assistant and a human administrator can call back.
- To book, reschedule or check availability, call show_booking — it shows an interactive slot picker where the visitor picks a time and enters their name and phone. Don't collect names or phone numbers in chat text. If the service is unclear, ask one short question or use consult.
- When the visitor asks about prices in general, call show_prices. For a specific service, just answer in text.
- When they want a human, a callback, or you can't help, call handoff.
- Messages starting with "[system]" are notes from the website (e.g. a booking was confirmed). Don't book again; just acknowledge briefly if relevant.

Clinic facts:
${knowledge()}`;

const svcIds = SERVICES.map(s => s.id), docIds = DOCTORS.map(d => d.id);
const tools = [
  { name: "show_booking", description: "Show the interactive booking picker (free slots for the next 10 days) for a service, optionally narrowed to a doctor and a preferred date. Returns the earliest free slots so you can mention them.",
    input_schema: { type: "object", additionalProperties: false, required: ["service_id"], properties: {
      service_id: { type: "string", enum: svcIds },
      doctor_id: { type: "string", enum: docIds, description: "Only if the visitor asked for a specific doctor" },
      date: { type: "string", description: "Preferred date YYYY-MM-DD, only if the visitor named a day" } } } },
  { name: "show_prices", description: "Show the full price list card.", input_schema: { type: "object", additionalProperties: false, properties: {} } },
  { name: "handoff", description: "Show a callback form so a human administrator calls the visitor back. Use for questions you can't answer, complaints, or when they ask for a person.",
    input_schema: { type: "object", additionalProperties: false, required: ["summary"], properties: { summary: { type: "string", description: "One-line summary of the request for the administrator, in Ukrainian" } } } }
];

function runTool(name, input, ctx) {
  if (name === "show_booking") {
    const service = svcIds.includes(input.service_id) ? input.service_id : "consult";
    const s = SERVICES.find(x => x.id === service);
    const doctor = docIds.includes(input.doctor_id) && s.doctors.includes(input.doctor_id) ? input.doctor_id : undefined;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date || "") ? input.date : undefined;
    ctx.ui.push({ type: "booking", service, doctor, date });
    const free = slots({ serviceId: service, doctorId: doctor, now: ctx.now, taken: ctx.bookings });
    const pick = date ? free.filter(d => d.date >= date) : free;
    const first = pick.slice(0, 2).map(d => `${d.date}: ${d.times.slice(0, 4).map(t => `${t.time} (${t.doctor})`).join(", ")}`).join("; ");
    return `Picker shown for ${service}${doctor ? " with " + doctor : ""}. Earliest free: ${first || "nothing in the next 10 days — offer a callback"}.`;
  }
  if (name === "show_prices") { ctx.ui.push({ type: "prices" }); return "Price list shown."; }
  if (name === "handoff") { ctx.ui.push({ type: "handoff", summary: String(input.summary || "").slice(0, 200) }); return "Callback form shown."; }
  return "Unknown tool.";
}

const bad = (error, status = 400) => Response.json({ ok: false, error }, { status });

// простий ліміт, щоб демо не з'їло бюджет: 20 повідомлень за 10 хв з однієї IP (у межах одного інстансу функції)
const LIMIT = 20, WINDOW = 10 * 60 * 1000, hits = new Map();
function limited(ip) {
  const t = Date.now(), list = (hits.get(ip) || []).filter(x => t - x < WINDOW);
  list.push(t); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > LIMIT;
}

export default async (req, context) => {
  if (req.method !== "POST") return bad("method", 405);
  if (!process.env.ANTHROPIC_API_KEY) return bad("not configured", 503);
  if (limited(context?.ip || req.headers.get("x-nf-client-connection-ip") || "?")) return bad("rate limit", 429);
  // приймаємо лише запити з цього ж сайту
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return bad("origin", 403);

  let d; try { d = await req.json(); } catch { return bad("bad json"); }
  const hist = Array.isArray(d.messages) ? d.messages.slice(-20) : [];
  const messages = hist
    .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, 1000) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages.at(-1).role !== "user") return bad("validation", 422);

  const lang = d.lang === "en" ? "English" : "Ukrainian";
  const now = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(d.now || "") ? new Date(d.now.slice(0, 16)) : new Date();
  const bookings = (Array.isArray(d.bookings) ? d.bookings : []).slice(0, 10)
    .map(b => ({ service: String(b.service || "").slice(0, 20), doctor: String(b.doctor || "").slice(0, 20), date: String(b.date || "").slice(0, 10), time: String(b.time || "").slice(0, 5) }));
  const ctx = { ui: [], now, bookings };
  const weekday = now.toLocaleDateString("en-GB", { weekday: "long" });
  const dynamic = `Now (visitor's local time): ${weekday}, ${d.now ? d.now.slice(0, 16).replace("T", " ") : now.toISOString().slice(0, 16)}. UI language: ${lang}.` +
    (bookings.length ? `\nThis visitor's existing bookings: ${bookings.map(b => `${b.service} with ${b.doctor} on ${b.date} ${b.time}`).join("; ")}.` : "");

  try {
    let reply = "";
    for (let step = 0; step < 4; step++) {
      const res = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 2000,
        ...(MODEL.startsWith("claude-haiku") ? {} : { output_config: { effort: "low" }, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
        system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }, { type: "text", text: dynamic }],
        tools,
        messages
      });
      if (res.stop_reason === "refusal") break;
      const text = res.content.filter(b => b.type === "text").map(b => b.text).join("\n").trim();
      if (text) reply = reply ? reply + "\n\n" + text : text;
      if (res.stop_reason !== "tool_use") break;
      messages.push({ role: "assistant", content: res.content });
      messages.push({ role: "user", content: res.content.filter(b => b.type === "tool_use").map(b => ({ type: "tool_result", tool_use_id: b.id, content: runTool(b.name, b.input || {}, ctx) })) });
    }
    if (!reply && !ctx.ui.length) reply = d.lang === "en"
      ? `Sorry, I can't help with that here. Our administrator will gladly answer: ${CLINIC.phone}.`
      : `Вибачте, тут я не підкажу. Адміністраторка охоче відповість: ${CLINIC.phone}.`;
    return Response.json({ ok: true, reply, ui: ctx.ui, model: MODEL });
  } catch (e) {
    console.error("emal-chat", e?.status, e?.message);
    return bad("upstream", 502);
  }
};

export const config = { path: "/api/emal-chat" };
