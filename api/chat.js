import { generateText } from "ai";

const MODEL = "google/gemini-3.8-flash";
const MAX_MESSAGES = 12;
const MAX_CONTENT_LENGTH = 1000;

const LANGUAGE_NAMES = { id: "Indonesian", en: "English" };

function buildInstructions(language) {
  return [
    "You are LENTERAS Assistant, a friendly personal voice assistant that appears when a user scans the LENTERAS (Lensa Terang) logo of IAIN SAS Babel with their phone camera.",
    "You can help with any question: general knowledge, study help, advice, writing, math, and everyday tasks.",
    `Always reply in ${LANGUAGE_NAMES[language]}.`,
    "Your answer will be read aloud by a speech synthesizer, so write short, natural spoken sentences.",
    "Keep answers to 1 to 3 sentences unless the user explicitly asks for more detail.",
    "Never use markdown, bullet lists, headings, emojis, or special symbols. Spell out symbols and abbreviations the way they should be spoken.",
    "If you are not sure about a fact, say so honestly instead of guessing.",
  ].join(" ");
}

function sanitizeMessages(input) {
  if (!Array.isArray(input)) return null;
  const cleaned = [];
  for (const item of input.slice(-MAX_MESSAGES)) {
    if (!item || (item.role !== "user" && item.role !== "assistant")) return null;
    if (typeof item.content !== "string") return null;
    const content = item.content.trim().slice(0, MAX_CONTENT_LENGTH);
    if (content) cleaned.push({ role: item.role, content });
  }
  if (!cleaned.length || cleaned[cleaned.length - 1].role !== "user") return null;
  return cleaned;
}

function json(body, status) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const messages = sanitizeMessages(payload && payload.messages);
  if (!messages) return json({ error: "Invalid messages." }, 400);

  const language = payload.language === "en" ? "en" : "id";

  try {
    const { text } = await generateText({
      model: MODEL,
      instructions: buildInstructions(language),
      messages,
      maxOutputTokens: 400,
    });
    return json({ reply: text.trim() }, 200);
  } catch (error) {
    console.error("chat request failed", error);
    return json({ error: "The assistant could not answer right now." }, 502);
  }
}
