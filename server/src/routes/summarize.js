import { Router } from "express";
import OpenAI from "openai";
import Summary from "../models/Summary.js";

const router = Router();

const MAX_INPUT_CHARS = 12000;

function getOpenAIClient() {
  const key = process.env.OPENAI_API_KEY;
  if (!key?.trim()) {
    const e = new Error("OpenAI API key is not configured on the server.");
    e.statusCode = 503;
    throw e;
  }
  return new OpenAI({ apiKey: key });
}

router.post("/", async (req, res, next) => {
  try {
    const text =
      typeof req.body?.text === "string" ? req.body.text.trim() : "";

    if (!text) {
      return res.status(400).json({
        ok: false,
        error: "Please provide non-empty text in the request body as { \"text\": \"...\" }.",
      });
    }

    if (text.length > MAX_INPUT_CHARS) {
      return res.status(400).json({
        ok: false,
        error: `Text is too long. Maximum length is ${MAX_INPUT_CHARS} characters.`,
      });
    }

    const openai = getOpenAIClient();
    const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant. Summarize the user's text clearly and concisely. Use short paragraphs or bullet points when it improves readability. Do not add a preamble like 'Here is a summary'.",
        },
        { role: "user", content: text },
      ],
      max_tokens: 1024,
      temperature: 0.3,
    });

    const summary =
      completion.choices[0]?.message?.content?.trim() || "";

    if (!summary) {
      const e = new Error("The model returned an empty summary. Try again.");
      e.statusCode = 502;
      throw e;
    }

    try {
      await Summary.create({
        inputLength: text.length,
        summary,
      });
    } catch (dbErr) {
      console.error("Summary log save failed:", dbErr.message);
    }

    res.json({ ok: true, summary });
  } catch (err) {
    if (err?.status === 429) {
      err.statusCode = 429;
      err.message = "Rate limited by the AI provider. Please wait and try again.";
    } else if (err?.status >= 400 && err?.status < 500) {
      err.statusCode = err.status;
      err.message =
        err.message || "The AI provider rejected the request. Check your API key and quota.";
    }
    next(err);
  }
});

export default router;
