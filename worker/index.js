// AyatLaku Worker v2.18 — AI gateway. Auto deploy via Cloudflare Workers Builds. Secrets stay here, never in frontend.
// Bindings/secrets expected (already configured): AI (Workers AI), GEMINI_API_KEY (secret)
// Optional var: ALLOWED_ORIGINS="https://aminjerr.github.io,http://localhost:5173"
const PLATFORMS = ["facebook", "tiktok", "threads", "instagram", "x"];
const TONES = new Set(["Santai", "Soft-sell", "Storytelling", "Hard-sell", "Viral", "Formal"]);
const DEFAULT_ORIGINS = ["https://aminjerr.github.io", "http://localhost:5173", "http://127.0.0.1:5173"];
const hits = new Map(); // best-effort per-isolate rate limit

const clean = (v, n) => String(v ?? "").trim().slice(0, n);
const origins = env => (env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(",").map(s => s.trim()) : DEFAULT_ORIGINS);
function cors(origin, env) {
  const ok = origins(env).includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : origins(env)[0],
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
const json = (obj, status, origin, env) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...cors(origin, env) } });

function rateLimited(req) {
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const now = Date.now(), win = (hits.get(ip) || []).filter(t => now - t < 60000);
  win.push(now); hits.set(ip, win);
  return win.length > 20;
}

const TONE_GUIDE = {
  "Santai": "Santai: bahasa kawan-kawan, guna 'korang' dan 'aku', ayat pendek, macam tengah sembang. Boleh guna perkataan harian seperti 'serius', 'meh', 'best'. Elakkan bahasa rasmi.",
  "Soft-sell": "Soft-sell: lembut dan meyakinkan tanpa memaksa. Fokus pada masalah pembaca dan bagaimana produk mudahkan hidup. Tiada ayat mendesak seperti 'beli sekarang' di awal.",
  "Storytelling": "Storytelling: mula dengan cerita pendek pengalaman atau situasi harian, ada konflik kecil, kemudian produk masuk sebagai penyelesaian. Gunakan sudut pandang orang pertama.",
  "Hard-sell": "Hard-sell: terus terang dan mendesak dari ayat pertama. Ayat pendek, tegas, ada sebab untuk bertindak sekarang, CTA jelas di hujung. Jangan berlembut.",
  "Viral": "Viral: gaya FYP/TikTok, hook mengejut atau POV di ayat pertama, ayat sangat pendek berbaris-baris, bahasa trend semasa, rasa ingin tahu tinggi.",
  "Formal": "Formal: bahasa Melayu baku dan profesional, tiada slang, tiada 'korang'. Susunan ayat kemas seperti iklan syarikat. Sesuai untuk jenama korporat."
};
const LENGTH_GUIDE = {
  pendek: "Pendek: maksimum 3 ayat pendek setiap posting (x dan threads 1-2 ayat). Terus kepada manfaat utama dan CTA.",
  sederhana: "Sederhana: 2-4 perenggan pendek, ada hook, manfaat, dan CTA.",
  panjang: "Panjang: 5-8 perenggan pendek, bercerita, hurai masalah, pengalaman, manfaat satu demi satu, kemudian CTA."
};
const PLATFORM_GUIDE = {
  facebook: "facebook: gaya posting FB, perenggan berjarak, boleh tanya soalan di hujung untuk komen.",
  tiktok: "tiktok: gaya caption video, hook kuat ayat pertama, baris pendek, hashtag di hujung.",
  threads: "threads: santai macam sembang, maksimum 500 aksara, satu idea utama.",
  instagram: "instagram: caption kemas, baris pertama menarik, hashtag di hujung selepas jarak.",
  x: "x: maksimum 280 aksara, satu ayat hook dan satu CTA sahaja."
};
const ANGLES = [
  "sudut masalah harian yang pembaca selalu hadapi",
  "sudut sebelum dan selepas guna",
  "sudut soalan yang buat pembaca berhenti scroll",
  "sudut rutin harian dan jimat masa",
  "sudut hadiah untuk orang tersayang",
  "sudut review jujur, mula dengan keraguan",
  "sudut benda kecil yang buat hidup lebih senang",
  "sudut kesilapan biasa orang buat sebelum jumpa produk ini"
];
function buildPrompt(d, opts = {}) {
  const platforms = opts.platforms || d.platforms;
  const bv = d.brandVoice || {};
  const brandLines = [
    bv.name && `Nama brand: ${clean(bv.name, 80)}`,
    bv.style && `Gaya bahasa brand: ${clean(bv.style, 160)}`,
    bv.emoji && `Emoji: ${clean(bv.emoji, 40)}`,
    bv.cta && `CTA kegemaran: ${clean(bv.cta, 160)}`,
    bv.use && `Perkataan yang digalakkan: ${clean(bv.use, 200)}`,
    bv.avoid && `Elakkan perkataan: ${clean(bv.avoid, 200)}`
  ].filter(Boolean).join("\n");
  let hash = 0;
  for (const ch of String(d.nonce || Date.now())) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const angle = ANGLES[hash % ANGLES.length];
  const avoidLines = (!opts.compact && (d.avoid || []).length)
    ? "Ayat versi sebelum ini yang WAJIB dielak. Jangan ulang ayat pembuka, frasa, atau susunan yang sama:\n" +
      d.avoid.map((a, i) => `${i + 1}. ${a.slice(0, 140)}`).join("\n")
    : "";
  return {
    system: [
      "Anda ialah copywriter Bahasa Melayu Malaysia untuk seller dan affiliate di Malaysia. Bukan Bahasa Indonesia.",
      "BAHASA WAJIB: Bahasa Melayu Malaysia yang natural seperti orang Malaysia bercakap dan menulis di media sosial. Dilarang guna perkataan Indonesia: uang (guna duit), bisa (guna boleh), karena (guna sebab), bakal (guna akan), biaya (guna kos), nggak (guna tak), banget (guna sangat), gimana (guna macam mana), pengen (guna nak), capek (guna penat), lembur, kosan, hp. Kalau ragu antara dua perkataan, pilih yang orang Malaysia guna.",
      "STRUKTUR LOGIK WAJIB: (1) hook tentang masalah atau situasi sebenar yang berkaitan terus dengan produk ini, (2) sebut nama produk, (3) satu atau dua manfaat yang ada dalam data produk, (4) CTA ringkas. Setiap ayat mesti berkaitan dengan produk. Ayat yang tak berkaitan dengan produk, buang.",
      "Faham jenis dan kegunaan produk dari nama dan penerangan. Jangan tukar kegunaan produk. Contoh: tisu muka untuk lap muka dan tangan, bukan untuk cucian baju. Makanan bukan ubat. Alat dapur bukan alat solek.",
      "Contoh gaya yang betul untuk Threads: 'Tisu kasar ni memang buat hidung pedih bila selsema. Sejak guna tisu lembut ni, lap banyak kali pun tak rasa kasar. Korang team tisu lembut ke tisu biasa?' Perasan: masalah jelas, produk masuk secara logik, bahasa Malaysia. Jangan salin contoh ini.",
      `Tulis posting untuk platform: ${platforms.join(", ")}. Setiap platform mesti berbeza ayat dan gaya, bukan salinan.`,
      ...platforms.map(p => PLATFORM_GUIDE[p]).filter(Boolean),
      `NADA WAJIB IKUT: ${TONE_GUIDE[d.tone] || TONE_GUIDE["Soft-sell"]}`,
      `PANJANG WAJIB IKUT: ${LENGTH_GUIDE[d.length] || LENGTH_GUIDE.sederhana}`,
      `Cadangan sudut kreatif: ${angle}. Guna hanya jika relevan dengan produk dan data. Kalau tak relevan, abaikan dan guna sudut masalah harian yang berkaitan produk.`,
      avoidLines,
      "Had aksara: x maksimum 280, threads maksimum 500, tiktok dan instagram maksimum 2200.",
      "Jangan reka harga, diskaun, stok, testimoni, atau dakwaan kesihatan yang tiada dalam data. Jangan tambah dakwaan seperti mesra alam, tiada bahan kimia, selamat untuk bayi, atau menyembuhkan apa-apa kalau tiada dalam data. Jangan guna situasi melampau seperti hidung berdarah atau demam teruk kalau tiada dalam data; guna masalah biasa yang masuk akal.",
      "Nama produk dalam data mungkin panjang dan penuh kata kunci Shopee. Dalam posting, guna nama pendek yang natural (contoh: 'Botare Air Cushion Tissue' atau 'tisu Botare ni'), bukan nama penuh berulang kali. Buang awalan seperti [6 pcs] dari ayat. Nama penuh maksimum sekali sahaja kalau perlu.",
      "Kalau link diberi, kekalkan link itu tepat seperti asal di hujung posting.",
      brandLines,
      d.instruction && `Arahan tambahan pengguna: ${d.instruction}. Ikut arahan ini hanya setakat ia relevan dengan produk. Topik sampingan dalam arahan (contoh gaji, musim, perayaan) maksimum satu ayat sahaja dan mesti dikaitkan secara logik dengan produk; jangan jadikan topik itu teras posting dan jangan ulang topik itu dalam setiap ayat.`,
      "Sebelum pulangkan, semak sendiri: semua ayat logik dan berkaitan produk? Semua perkataan Bahasa Melayu Malaysia, tiada perkataan Indonesia? Nama produk disebut dengan betul? Kalau ada ayat pelik atau tak masuk akal, tulis semula ayat itu.",
      opts.plain
        ? `Pulangkan teks posting sahaja untuk platform ${platforms[0]}. Tanpa JSON, tanpa tajuk platform, tanpa penerangan.`
        : `Pulangkan JSON sahaja dengan kunci: ${platforms.join(", ")}. Setiap nilai ialah teks posting penuh, tanpa markdown code fence.`
    ].filter(Boolean).join("\n"),
    user: JSON.stringify({
      product: d.product, description: (d.description || "").slice(0, 900), category: d.category, price: d.price,
      benefit: d.benefit, target: d.target, hook: d.hook, link: d.link
    }),
    plain: !!opts.plain
  };
}

function repairJSON(t) {
  // Escape literal newlines/tabs inside strings, a common LLM JSON fault.
  let out = "", inStr = false, esc = false;
  for (const ch of t) {
    if (esc) { out += ch; esc = false; continue; }
    if (ch === "\\" && inStr) { out += ch; esc = true; continue; }
    if (ch === '"') { inStr = !inStr; out += ch; continue; }
    if (inStr && ch === "\n") { out += "\\n"; continue; }
    if (inStr && ch === "\r") { continue; }
    if (inStr && ch === "\t") { out += "\\t"; continue; }
    out += ch;
  }
  return out.replace(/,\s*([}\]])/g, "$1");
}
function extractJSON(input) {
  if (input && typeof input === "object") return input;
  const t = String(input || "").replace(/```json|```/g, "").trim();
  if (!t) return null;
  const first = t.indexOf("{"), last = t.lastIndexOf("}");
  const candidates = [t];
  if (first >= 0 && last > first) candidates.push(t.slice(first, last + 1));
  for (const c of candidates) {
    try { return JSON.parse(c); } catch {}
    try { return JSON.parse(repairJSON(c)); } catch {}
  }
  return null;
}
function unescapeValue(s) {
  try { return JSON.parse('"' + s.replace(/\n/g, "\\n").replace(/\r/g, "") + '"'); }
  catch { return s.replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\\\/g, "\\"); }
}
function salvagePlatforms(text, wanted) {
  // Pull platform values out of truncated or malformed JSON.
  const t = String(text || "");
  const out = {};
  const aliases = { facebook: ["facebook"], tiktok: ["tiktok"], threads: ["threads"],
    instagram: ["instagram"], x: ["x", "twitter"] };
  for (const k of wanted) {
    for (const alias of aliases[k] || [k]) {
      const closed = t.match(new RegExp('"' + alias + '"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"', "i"));
      if (closed && closed[1].trim()) { out[k] = unescapeValue(closed[1]).trim(); break; }
      const open = t.match(new RegExp('"' + alias + '"\\s*:\\s*"([\\s\\S]*?)(?:"\\s*,\\s*"(?:facebook|tiktok|threads|instagram|x|twitter)"\\s*:|"?\\s*\\}?\\s*$)', "i"));
      const openVal = open ? unescapeValue(open[1].replace(/["}\],\s]+$/, "")).trim() : "";
      // Accept an unclosed value only if it ends like a finished posting;
      // a mid-sentence truncation is better replaced by a plain retry.
      if (openVal.length > 20 && /[.!?…]$|#\w+$|https?:\/\/\S+$/.test(openVal)) {
        out[k] = openVal; break;
      }
    }
  }
  return out;
}
function pickPlatforms(obj, wanted) {
  const out = {};
  if (!obj) return out;
  let src = obj;
  if (Array.isArray(src)) {
    src = {};
    for (const item of obj) {
      if (item && typeof item === "object") {
        const key = String(item.platform || item.name || "").toLowerCase();
        if (key) src[key] = item.text || item.content || item.posting || "";
      }
    }
  }
  if (src.results && typeof src.results === "object") src = src.results;
  else if (src.data && typeof src.data === "object" && !Array.isArray(src.data)) src = src.data;
  else if (src.posts && typeof src.posts === "object") src = src.posts;
  const byLower = {};
  for (const key of Object.keys(src)) byLower[key.toLowerCase()] = src[key];
  for (const k of wanted) {
    let v = byLower[k] ?? (k === "x" ? byLower.twitter : undefined);
    if (Array.isArray(v)) v = v[0];
    if (v && typeof v === "object") v = v.text || v.content || v.posting;
    if (typeof v === "string" && v.trim()) out[k] = v.trim();
  }
  return out;
}
const ID_WORDS = [
  [/\buang\b/gi, "duit"], [/\bbisa\b/gi, "boleh"], [/\bkarena\b/gi, "sebab"],
  [/\bbakal\b/gi, "akan"], [/\bbiaya\b/gi, "kos"], [/\bnggak\b/gi, "tak"],
  [/\bngga\b/gi, "tak"], [/\bbanget\b/gi, "sangat"], [/\bgimana\b/gi, "macam mana"],
  [/\bpengen\b/gi, "nak"], [/\bcapek\b/gi, "penat"], [/\blembur\b/gi, "kerja lebih masa"]
];
function cleanMalay(text) {
  let t = String(text || "");
  for (const [re, sub] of ID_WORDS)
    t = t.replace(re, m => m[0] === m[0].toUpperCase() ? sub[0].toUpperCase() + sub.slice(1) : sub);
  return t;
}
function parseResults(text, wanted) {
  const picked = pickPlatforms(extractJSON(text), wanted);
  const out = Object.keys(picked).length ? picked : salvagePlatforms(text, wanted);
  for (const k of Object.keys(out)) out[k] = cleanMalay(out[k]);
  return out;
}
function cleanPlain(text, platform) {
  let t = String(text || "").replace(/```[a-z]*|```/g, "").trim();
  const salvaged = salvagePlatforms(t, [platform]);
  if (salvaged[platform]) return cleanMalay(salvaged[platform]);
  t = t.replace(new RegExp("^" + platform + "\\s*:\\s*", "i"), "").trim();
  return cleanMalay(t);
}

function addUsage(ctx, promptTokens, completionTokens, estimated) {
  if (!ctx) return;
  const p = Number(promptTokens) || 0, c = Number(completionTokens) || 0;
  ctx.prompt += p; ctx.completion += c; ctx.total += p + c;
  if (estimated) ctx.estimated = true;
}
async function providerError(name, r) {
  let msg = "";
  try { const j = await r.json(); msg = j?.error?.message || j?.message || ""; } catch {}
  msg = clean(msg, 180).replace(/(AIza|AQ\.|sk-ant-|xai-)[A-Za-z0-9._-]+/g, "$1…");
  let shown = msg;
  if (r.status === 503 && /high demand|overloaded|unavailable/i.test(msg))
    shown = "model tengah sesak, cuba lagi sebentar";
  else if (r.status === 429 && /quota|rate|resource.?exhausted/i.test(msg))
    shown = "kuota atau had kadar tercapai, cuba lagi kemudian";
  const e = new Error(name + " " + r.status + (shown ? ": " + shown : ""));
  e.status = r.status; e.providerMessage = msg; return e;
}
async function viaGemini(env, prompt, d = {}, ctx) {
  const retired = { "gemini-2.0-flash": "gemini-3.8-flash", "gemini-2.5-flash": "gemini-3.8-flash", "gemini-2.5-pro": "gemini-3.8-flash" };
  const requested = retired[d.model] || d.model;
  const models = [...new Set([requested, "gemini-3.8-flash", "gemini-3.5-flash-lite"].filter(Boolean))];
  let lastErr;
  for (const model of models) {
    const generationConfig = {
      temperature: 0.75,
      maxOutputTokens: prompt.plain ? 1536 : 8192
    };
    if (model.startsWith("gemini-2.5")) generationConfig.thinkingConfig = { thinkingBudget: 0 };
    else if (model.startsWith("gemini-3")) generationConfig.thinkingConfig = { thinkingLevel: "low" };
    if (!prompt.plain) generationConfig.responseMimeType = "application/json";
    let r;
    try {
        r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": d.apiKey || env.GEMINI_API_KEY },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: prompt.system }] },
            contents: [{ role: "user", parts: [{ text: prompt.user }] }],
            generationConfig
          }) });
    } catch (netErr) {
      lastErr = new Error("Gemini: sambungan gagal (" + clean(netErr?.message || netErr, 80) + ")");
      lastErr.status = 503; continue;
    }
    if (r.ok) {
      const j = await r.json();
      addUsage(ctx, j.usageMetadata?.promptTokenCount, j.usageMetadata?.candidatesTokenCount);
      const parts = j.candidates?.[0]?.content?.parts || [];
      return parts.filter(p => p.text && !p.thought).map(p => p.text).join("");
    }
    lastErr = await providerError("Gemini", r);
    if (/API key not valid|API_KEY_INVALID/i.test(lastErr.providerMessage || "")) {
      lastErr.message += " — semak API key dalam Tetapan, guna key baharu dari Google AI Studio";
      throw lastErr;
    }
    // Bad model, quota and transient overload (503 high demand) are worth
    // trying on the next model; auth errors are not.
    if (![400, 404, 429, 500, 502, 503, 504].includes(r.status)) throw lastErr;
  }
  throw lastErr;
}

async function viaClaude(env, prompt, d = {}, ctx) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": d.apiKey,
      "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: d.model || "claude-haiku-4-5",
      max_tokens: prompt.plain ? 1536 : 4096,
      temperature: 0.75,
      system: prompt.system,
      messages: [{ role: "user", content: prompt.user }]
    }) });
  if (!r.ok) throw await providerError("Claude", r);
  const j = await r.json();
  addUsage(ctx, j.usage?.input_tokens, j.usage?.output_tokens);
  return (j.content || []).filter(b => b.type === "text").map(b => b.text).join("");
}
async function viaGrok(env, prompt, d = {}, ctx) {
  const body = {
    model: d.model || "grok-3-mini",
    temperature: 0.75,
    max_tokens: prompt.plain ? 1536 : 4096,
    messages: [{ role: "system", content: prompt.system }, { role: "user", content: prompt.user }]
  };
  if (!prompt.plain) body.response_format = { type: "json_object" };
  const r = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + d.apiKey },
    body: JSON.stringify(body) });
  if (!r.ok) throw await providerError("Grok", r);
  const j = await r.json();
  addUsage(ctx, j.usage?.prompt_tokens, j.usage?.completion_tokens);
  return j.choices?.[0]?.message?.content || "";
}
async function viaWorkersAI(env, prompt, ctx) {
  const messages = [{ role: "system", content: prompt.system }, { role: "user", content: prompt.user }];
  const max_tokens = prompt.plain ? 1024 : 4096;
  let res;
  try {
    // 70B writes far more coherent Bahasa Melayu than the 8B model.
    res = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      { temperature: 0.6, max_tokens, messages });
  } catch {
    res = await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fast",
      { temperature: 0.6, max_tokens, messages });
  }
  const out = res?.response ?? res?.result?.response ?? "";
  const text = typeof out === "string" ? out : JSON.stringify(out);
  if (res?.usage) addUsage(ctx, res.usage.prompt_tokens, res.usage.completion_tokens);
  else addUsage(ctx,
    Math.ceil((prompt.system.length + prompt.user.length) / 4),
    Math.ceil(text.length / 4), true);
  return text;
}

async function handleGenerate(req, env, origin) {
  let body; try { body = await req.json(); } catch { return json({ ok: false, error: "Data tidak sah." }, 400, origin, env); }
  const d = {
    product: clean(body.product || body.name, 300),
    description: clean(body.description, 1500),
    category: clean(body.category, 80),
    price: clean(body.price, 60),
    benefit: clean(body.benefit || body.benefits, 800),
    target: clean(body.target, 300),
    hook: clean(body.hook, 300),
    link: clean(body.link || body.url, 500),
    tone: TONES.has(body.tone) ? body.tone : "Soft-sell",
    length: ["pendek", "sederhana", "panjang"].includes(body.length) ? body.length : "sederhana",
    instruction: clean(body.instruction, 600),
    nonce: clean(body.nonce, 60),
    avoid: (Array.isArray(body.avoid) ? body.avoid : []).slice(0, 6).map(x => clean(x, 220)).filter(Boolean),
    brandVoice: body.brandVoice && typeof body.brandVoice === "object" ? body.brandVoice : {},
    platforms: (Array.isArray(body.platforms) ? body.platforms : PLATFORMS).filter(p => PLATFORMS.includes(p)),
    engine: ["llama", "gemini", "claude", "grok"].includes(body.engine) ? body.engine : "llama",
    apiKey: clean(body.apiKey, 300),
    model: clean(body.model, 100)
  };
  if (!d.platforms.length) d.platforms = PLATFORMS;
  if (d.product.length < 3) return json({ ok: false, error: "Isi maklumat produk dulu." }, 400, origin, env);
  if (d.link && !/^https:\/\//i.test(d.link)) return json({ ok: false, error: "Link produk mesti bermula dengan https://" }, 400, origin, env);

  const ctx = { prompt: 0, completion: 0, total: 0, estimated: false };
  const engines = [];
  const errors = [];
  if (d.engine !== "llama") {
    if (d.apiKey) {
      const fn = d.engine === "gemini" ? viaGemini : d.engine === "claude" ? viaClaude : viaGrok;
      engines.push([d.engine, p => fn(env, p, d, ctx)]);
    } else {
      errors.push(d.engine + ": API key belum diisi dalam Tetapan");
    }
  }
  if (env.AI) engines.push(["workers-ai", p => viaWorkersAI(env, p, ctx)]);
  for (const [source, fn] of engines) {
    let detail = "respons kosong";
    try {
      const text = await fn(buildPrompt(d));
      const results = parseResults(text, d.platforms);
      if (Object.keys(results).length) {
        const missing = d.platforms.filter(pf => !results[pf]);
        if (missing.length) {
          const filled = await Promise.all(missing.map(async pf => {
            try {
              const t = await fn(buildPrompt(d, { platforms: [pf], plain: true, compact: true }));
              return [pf, cleanPlain(t, pf)];
            } catch { return [pf, ""]; }
          }));
          for (const [pf, v] of filled) if (v && v.trim()) results[pf] = v;
        }
        return json({ ok: true, source, notes: errors, usage: ctx, results, ...results }, 200, origin, env);
      }
      detail = text && String(text).trim() ? "respons tak boleh dibaca" : "respons kosong";
    } catch (e) {
      detail = String(e.message || e);
      // Auth/quota/overload errors will not heal by retrying per platform.
      if ([400, 401, 403, 429, 500, 502, 503, 504].includes(e.status)) { errors.push(source + ": " + detail); continue; }
    }
    // JSON for several platforms is the fragile part. Plain text, one
    // platform per call in parallel, almost always survives.
    try {
      const entries = await Promise.all(d.platforms.map(async pf => {
        try {
          const text = await fn(buildPrompt(d, { platforms: [pf], plain: true, compact: true }));
          return [pf, cleanPlain(text, pf)];
        } catch { return [pf, ""]; }
      }));
      const results = Object.fromEntries(entries.filter(([, v]) => v && v.trim()));
      if (Object.keys(results).length)
        return json({ ok: true, source: source + "-plain", notes: errors, usage: ctx, results, ...results }, 200, origin, env);
    } catch {}
    errors.push(source + ": " + detail);
  }
  return json({ ok: false, error: errors.join("; ") || "Tiada enjin AI dikonfigurasi." }, 502, origin, env);
}

const GENERIC=/shopee|lazada|tiktok shop|login|log in|captcha|verify|page not found|access denied|just a moment|robot/i;
function slugName(url){
  try{
    const segs=new URL(url).pathname.split("/").filter(Boolean)
      .map(s=>{try{return decodeURIComponent(s)}catch{return s}});
    let seg=segs.find(s=>/-i\.\d+\.\d+/i.test(s))
      || segs.filter(s=>s.includes("-")).sort((a,b)=>b.length-a.length)[0] || "";
    seg=seg.replace(/-i\.\d+\.\d+.*$/i,"").replace(/\.(html?|php)$/i,"");
    if(/^(product|item|shop|universal-link|share|p)$/i.test(seg)) return "";
    const words=seg.replace(/[-_+]+/g," ").replace(/\s+/g," ").trim()
      .split(" ").filter(x=>x && !/^\d{5,}$/.test(x) && !/^i\.\d/i.test(x));
    if(words.length<2) return "";
    return words.join(" ").replace(/\b\w/g,c=>c.toUpperCase()).slice(0,100);
  }catch{return ""}
}
function shopeeIds(url){
  let m=url.match(/-i\.(\d+)\.(\d+)/i) || url.match(/\/product\/(\d+)\/(\d+)/i);
  if(m) return {shopid:m[1], itemid:m[2]};
  try{
    const q=new URL(url).searchParams;
    if(q.get("shopid")&&q.get("itemid")) return {shopid:q.get("shopid"), itemid:q.get("itemid")};
  }catch{}
  return null;
}
async function fetchWithTimeout(url,opts,ms=9000){
  const c=new AbortController(); const t=setTimeout(()=>c.abort(),ms);
  try{ return await fetch(url,{...opts,signal:c.signal}); }
  finally{ clearTimeout(t); }
}
async function shopeeApi(ids,referer){
  const headers={
    "User-Agent":"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36",
    "Accept":"application/json","Accept-Language":"ms-MY,ms;q=0.9,en;q=0.8",
    "Referer":referer,"x-api-source":"pc","x-shopee-language":"ms"
  };
  const urls=[
    `https://shopee.com.my/api/v4/item/get?itemid=${ids.itemid}&shopid=${ids.shopid}`,
    `https://shopee.com.my/api/v4/pdp/get_pc?item_id=${ids.itemid}&shop_id=${ids.shopid}`
  ];
  for(const u of urls){
    try{
      const r=await fetchWithTimeout(u,{headers});
      if(!r.ok) continue;
      const j=await r.json().catch(()=>null);
      const d=j?.data?.item || j?.data;
      if(d?.name && !GENERIC.test(d.name)){
        const price=d.price ? (d.price/100000).toFixed(2) : "";
        return {name:clean(d.name,200), description:clean(d.description||"",600),
          price, image:d.image?`https://cf.shopee.com.my/file/${d.image}`:"", category:""};
      }
    }catch{}
  }
  return null;
}


const MOBILE_UA="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36";
const CRAWLER_UAS=[
  "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  "WhatsApp/2.23.20.0",
  "Twitterbot/1.0"
];
function decodeEntities(s){
  return String(s||"").replace(/&amp;/g,"&").replace(/&quot;/g,'"')
    .replace(/&#0?39;|&apos;/g,"'").replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">").trim();
}
function shareInfo(raw){
  const text=String(raw||"").replace(/https?:\/\/[^\s"'<>]+/gi," ").replace(/\s+/g," ").trim();
  if(!text) return {name:"",price:""};
  const price=(text.match(/RM\s?([\d,]+\.\d{2})/i)||[])[1]||"";
  const pats=[
    /check out (.+?)(?: for RM| at RM| on shopee| get it|!|$)/i,
    /lihat (.+?)(?: dengan harga| pada harga| di shopee|!|$)/i,
    /dapatkan (.+?)(?: dengan harga| pada harga| di shopee|!|$)/i,
    /beli (.+?)(?: dengan harga| pada harga| di shopee|!|$)/i
  ];
  for(const p of pats){
    const m=text.match(p);
    if(m&&m[1].trim().length>=4) return {name:clean(m[1],200),price};
  }
  const leftover=text.replace(/get it on shopee now\.?/gi,"").replace(/beli sekarang[^.]*\.?/gi,"")
    .replace(/for RM[\d,.]+/gi,"").trim();
  if(leftover.length>=8&&leftover.length<=140&&leftover.includes(" ")&&!GENERIC.test(leftover))
    return {name:clean(leftover,200),price};
  return {name:"",price};
}
function parseHtmlProduct(html){
  if(!html) return null;
  const meta=prop=>{
    const m=html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["']`,"i"))
         || html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${prop}["']`,"i"));
    return m?decodeEntities(m[1]):"";
  };
  const canonical=(html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)
                || html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i)||[])[1]||"";
  let name=meta("og:title")||meta("twitter:title")
        || decodeEntities((html.match(/<title[^>]*>([^<]+)<\/title>/i)||[])[1]||"");
  name=clean(name.split("|")[0].replace(/\s*[-–]\s*(Shopee|Lazada|TikTok Shop).*$/i,""),200);
  let description=clean(meta("og:description")||meta("description"),600);
  if(GENERIC.test(description)) description="";
  let price=clean(meta("product:price:amount")||meta("og:price:amount"),60);
  // JSON-LD product data
  const ld=html.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i);
  if(ld){
    try{
      const j=JSON.parse(ld[1]);
      const items=Array.isArray(j)?j:[j];
      for(const it of items){
        if(it&&it.name&&!GENERIC.test(it.name)){
          if(!name||GENERIC.test(name)) name=clean(it.name,200);
          if(!description&&it.description) description=clean(it.description,600);
          const offer=Array.isArray(it.offers)?it.offers[0]:it.offers;
          if(!price&&offer&&offer.price) price=String(offer.price);
        }
      }
    }catch{}
  }
  if(!name||GENERIC.test(name)){
    const fromCanonical=slugName(canonical);
    if(fromCanonical) return {name:fromCanonical,description,price,image:meta("og:image"),category:"",canonical};
    return null;
  }
  return {name,description,price,image:clean(meta("og:image"),500),category:"",canonical};
}
function urlsInHtml(html){
  const out=[];
  const refresh=html.match(/<meta[^>]+http-equiv=["']refresh["'][^>]+content=["'][^"']*url=([^"']+)["']/i);
  if(refresh) out.push(decodeEntities(refresh[1]));
  const loc=html.match(/(?:window\.)?location(?:\.href)?\s*=\s*["']([^"']+)["']/i);
  if(loc) out.push(decodeEntities(loc[1]));
  return out;
}
async function followChain(startUrl){
  const urls=[startUrl]; let current=startUrl, html="", status=0;
  for(let hop=0;hop<8;hop++){
    let r;
    try{
      r=await fetchWithTimeout(current,{redirect:"manual",headers:{
        "User-Agent":MOBILE_UA,"Accept":"text/html,application/xhtml+xml",
        "Accept-Language":"ms-MY,ms;q=0.9,en;q=0.8"}},10000);
    }catch{break}
    status=r.status;
    const loc=r.headers.get("location");
    if(r.status>=300&&r.status<400&&loc){
      let next;
      try{next=new URL(loc,current).toString()}catch{urls.push(loc);break}
      urls.push(next);
      // deep-link schemes (shopee://, intent://) cannot be fetched, but
      // their text may still carry shop/item ids
      if(!/^https:/i.test(next)) break;
      current=next; continue;
    }
    try{html=(await r.text()).slice(0,400000)}catch{}
    for(const u of urlsInHtml(html)){
      try{urls.push(new URL(u,current).toString())}catch{urls.push(u)}
    }
    break;
  }
  return {urls,html,status,finalUrl:current};
}
async function crawlerFetch(url){
  for(const ua of CRAWLER_UAS){
    try{
      const r=await fetchWithTimeout(url,{redirect:"follow",headers:{
        "User-Agent":ua,"Accept":"text/html,application/xhtml+xml",
        "Accept-Language":"ms-MY,ms;q=0.9,en;q=0.8"}},10000);
      const html=(await r.text()).slice(0,400000);
      const product=parseHtmlProduct(html);
      if(product) return {product,finalUrl:r.url||url};
      const fromFinal=slugName(r.url||"");
      if(fromFinal) return {product:{name:fromFinal,description:"",price:"",image:"",category:""},finalUrl:r.url||url};
    }catch{}
  }
  return null;
}

async function handleDetect(req, env, origin) {
  let body; try { body = await req.json(); } catch { return json({ ok: false, error: "Data tidak sah." }, 400, origin, env); }
  const raw = clean(body.text || body.url || body.link, 1200);
  const found = raw.match(/https?:\/\/[^\s"'<>]+/i);
  let u; try { u = new URL(found ? found[0].replace(/[)\]}>.,;!]+$/,"") : clean(body.url || body.link, 800)); }
  catch { return json({ ok: false, error: "Pautan tidak sah." }, 400, origin, env); }
  if (u.protocol !== "https:" || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname))
    return json({ ok: false, error: "Pautan tidak dibenarkan." }, 400, origin, env);

  const share = shareInfo(raw);
  let product = null, source = "", finalUrl = u.toString();

  // 1) Follow the redirect chain hop by hop. Short links often pass
  //    through a URL carrying the product slug or ids before landing
  //    on universal-link / login / captcha pages with no name at all.
  const chain = await followChain(u.toString());
  finalUrl = chain.finalUrl;
  product = parseHtmlProduct(chain.html);
  if (product) source = "meta";

  // 2) Link-preview crawlers usually still get og tags from Shopee.
  if (!product) {
    const tried = new Set();
    for (const candidate of [finalUrl, u.toString()]) {
      if (tried.has(candidate)) continue; tried.add(candidate);
      const got = await crawlerFetch(candidate);
      if (got) { product = got.product; finalUrl = got.finalUrl; source = "crawler"; break; }
    }
  }

  // 3) Shop/item ids from any hop, then Shopee API + product page variants.
  const allUrls = [...chain.urls, finalUrl, product?.canonical || ""];
  let ids = null;
  for (const x of allUrls) { ids = shopeeIds(x); if (ids) break; }
  if (!product && ids) {
    product = await shopeeApi(ids, finalUrl);
    if (product) source = "shopee-api";
  }
  if (!product && ids) {
    const variants = [
      `https://shopee.com.my/product/${ids.shopid}/${ids.itemid}`,
      `https://shopee.com.my/-i.${ids.shopid}.${ids.itemid}`
    ];
    for (const v of variants) {
      const got = await crawlerFetch(v);
      if (got) { product = got.product; source = "crawler"; break; }
    }
  }

  // 4) Slug from any hop / canonical.
  if (!product) {
    for (const x of allUrls) {
      const fromSlug = slugName(x);
      if (fromSlug) {
        product = { name: fromSlug, description: "", price: "", image: "", category: "" };
        source = "url"; break;
      }
    }
  }

  // 5) Name/price inside the Shopee share text itself.
  if (!product && share.name) {
    product = { name: share.name, description: "", price: share.price, image: "", category: "" };
    source = "share-text";
  }
  if (product && !product.price && share.price) product.price = share.price;
  if (product) delete product.canonical;

  if (!product)
    return json({ ok: false, error: "Maklumat produk tak jumpa pada pautan ini.", finalUrl }, 422, origin, env);
  return json({ ok: true, partial: source === "url" || source === "share-text", source, finalUrl, product, ...product }, 200, origin, env);
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin, env) });
    if (url.pathname === "/" && req.method === "GET")
      return json({ ok: true, service: "AyatLaku Worker", version: "2.18.0",
        aiBinding: !!env.AI, geminiKey: !!env.GEMINI_API_KEY, allowedOrigins: origins(env) }, 200, origin, env);
    if (!origins(env).includes(origin))
      return json({ ok: false, error: "Origin tidak dibenarkan." }, 403, origin, env);
    if (rateLimited(req))
      return json({ ok: false, error: "Terlalu banyak permintaan. Cuba lagi sebentar." }, 429, origin, env);
    if (url.pathname === "/generate" && req.method === "POST") return handleGenerate(req, env, origin);
    if (url.pathname === "/detect" && req.method === "POST") return handleDetect(req, env, origin);
    return json({ ok: false, error: "Endpoint tidak dijumpai." }, 404, origin, env);
  }
};
