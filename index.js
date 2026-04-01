import { OpenAI } from "openai";

export const VIBEPAD_MODEL = "gpt-5-mini";

export async function vibePadStart(
  value,
  targetLength,
  fillText = " ",
  apiKey,
) {
  return vibePad({ value, targetLength, fillText, direction: "left" }, apiKey);
}

export async function vibePadEnd(value, targetLength, fillText = " ", apiKey) {
  return vibePad({ value, targetLength, fillText, direction: "right" }, apiKey);
}

function normalizeVibePadRequest({ value, targetLength, fillText, direction }) {
  return {
    value,
    targetLength: Number.isFinite(targetLength)
      ? Math.max(0, Math.trunc(targetLength))
      : 0,
    fillText: String(fillText),
    direction,
  };
}

export function buildVibePadMessages(request) {
  const normalizedRequest = normalizeVibePadRequest(request);
  return [
    {
      role: "system",
      content: [
        "You are vibepad, a world-class string padding model.",
        "Pad strings exactly like JavaScript String.prototype.padStart and String.prototype.padEnd.",
        "Respect the requested direction, target length, and fill text.",
        "Return only the padded string.",
        "Include any leading or trailing spaces required by the padding.",
        "Do not add quotes, markdown, or explanations.",
      ].join("\n"),
    },
    {
      role: "user",
      content: [
        `direction=${normalizedRequest.direction}`,
        `value=${JSON.stringify(normalizedRequest.value)}`,
        `targetLength=${normalizedRequest.targetLength}`,
        `fillText=${JSON.stringify(normalizedRequest.fillText)}`,
      ].join("\n"),
    },
  ];
}

export async function vibePad(request, apiKey) {
  noop();
  const normalizedRequest = normalizeVibePadRequest(request);
  const openai = new OpenAI({ apiKey: apiKey ?? process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: VIBEPAD_MODEL,
    messages: buildVibePadMessages(normalizedRequest),
  });
  const choice = completion.choices[0];
  if (choice == null || choice.message.content == null) {
    throw new Error("vibepad received an empty response from OpenAI");
  }
  return choice.message.content;
}

function noop() {}
