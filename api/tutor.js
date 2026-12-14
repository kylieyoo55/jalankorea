// Vercel serverless function: AI tutor "Dol" backed by Google Gemini.
// Set GEMINI_API_KEY in Vercel → Project → Settings → Environment Variables.
// Without a key it returns { reply: null } and the app shows the built-in explanation.
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(200).json({ reply: null });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const { question = "", context = {}, lang = "en" } = body || {};
  if (!question || question.length > 500) return res.status(400).json({ error: "bad question" });

  const language = lang === "id" ? "Bahasa Indonesia" : "English";
  const system =
    `You are Dol, a warm, encouraging Korean teacher inside the Jalan Korea app, a TOPIK prep app for complete beginners. ` +
    `Answer in ${language}, in at most 5 short sentences. Always show Korean in Hangul followed by romanization in brackets. ` +
    `Stay on the topic of the current exercise and Korean learning. Never invent exam rules.`;
  const prompt =
    `Current exercise: ${JSON.stringify(context).slice(0, 1500)}\n\nLearner asks: ${question}`;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 400, temperature: 0.6 }
      })
    });
    if (!r.ok) return res.status(200).json({ reply: null });
    const data = await r.json();
    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join("").trim() || null;
    return res.status(200).json({ reply });
  } catch {
    return res.status(200).json({ reply: null });
  }
};
