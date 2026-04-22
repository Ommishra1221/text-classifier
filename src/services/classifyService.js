const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const CATEGORIES = ["Complaint", "Query", "Feedback", "Other"];

// Maps category to a confidence score based on how clearly the model signals it
const buildConfidenceMap = (reasoning) => {
  const lower = reasoning.toLowerCase();
  const scores = {};
  const strongSignals = ["clearly", "definitely", "obviously", "certainly"];
  const weakSignals = ["possibly", "might", "could be", "perhaps"];

  CATEGORIES.forEach((cat) => {
    if (lower.includes(cat.toLowerCase())) {
      const hasStrong = strongSignals.some((s) => lower.includes(s));
      const hasWeak = weakSignals.some((s) => lower.includes(s));
      scores[cat] = hasStrong ? 0.95 : hasWeak ? 0.65 : 0.82;
    }
  });

  return scores;
};

async function classifyText(text) {
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 256,
    messages: [
      {
        role: "user",
        content: `You are a text classification assistant. Classify the following text into exactly ONE of these categories: Complaint, Query, Feedback, or Other.

Rules:
- Complaint: User is unhappy, reporting a problem, or expressing dissatisfaction.
- Query: User is asking a question or requesting information.
- Feedback: User is giving an opinion, suggestion, or review (neutral or positive).
- Other: Doesn't fit any of the above.

Respond ONLY in this exact JSON format (no extra text):
{"category": "<category>", "reasoning": "<one sentence explanation>"}

Text to classify: "${text}"`,
      },
    ],
  });

  const raw = message.content[0].text.trim();
  const parsed = JSON.parse(raw);

  if (!CATEGORIES.includes(parsed.category)) {
    parsed.category = "Other";
  }

  // Build confidence from reasoning or use fallback
  const confidenceMap = buildConfidenceMap(parsed.reasoning);
  const confidence = confidenceMap[parsed.category] ?? 0.80;

  return {
    category: parsed.category,
    confidence,
    reasoning: parsed.reasoning,
  };
}

module.exports = { classifyText };