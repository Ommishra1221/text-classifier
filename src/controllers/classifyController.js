const { classifyText } = require("../services/classifyService");

async function classify(req, res, next) {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string" || text.trim() === "") {
      return res.status(400).json({ error: "Field 'text' is required and must be a non-empty string." });
    }

    if (text.length > 2000) {
      return res.status(400).json({ error: "Text must be 2000 characters or fewer." });
    }

    const result = await classifyText(text.trim());

    return res.status(200).json({
      input: text.trim(),
      category: result.category,
      confidence: result.confidence,
      reasoning: result.reasoning,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { classify };