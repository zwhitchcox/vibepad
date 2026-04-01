import axios from "axios";

export const VIBEPAD_MODEL = "gpt-4o-mini";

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
  const normalizedRequest = normalizeVibePadRequest(request);
  const key = apiKey ?? process.env.OPENAI_API_KEY;
  
  if (!key) {
    throw new Error("vibepad requires an OpenAI API key. Set OPENAI_API_KEY environment variable or pass it directly.");
  }

  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: VIBEPAD_MODEL,
      messages: buildVibePadMessages(normalizedRequest),
      temperature: 0,
    },
    {
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json"
      }
    }
  );

  const choice = response.data.choices[0];
  if (choice == null || choice.message.content == null) {
    throw new Error("vibepad received an empty response from OpenAI");
  }
  return choice.message.content;
}

