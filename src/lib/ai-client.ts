import type { AiRequestInput, AiStreamLine } from "./ai-types";

export class AiError extends Error {}

const GENERIC = "The AI service couldn't be reached, so no response was generated. Please try again.";

/**
 * Sends a request to the AI route and reports text as it arrives.
 * Resolves with the full text; rejects with AiError (a message safe to show) or an AbortError on Stop.
 */
export async function streamAi(
  body: AiRequestInput,
  options: { onText: (fullText: string) => void; signal?: AbortSignal },
): Promise<string> {
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
  if (options.signal) init.signal = options.signal;

  let response: Response;
  try {
    response = await fetch("/api/ai", init);
  } catch (error) {
    if (isAbort(error)) throw error;
    throw new AiError(GENERIC);
  }

  if (!response.ok || !response.body) {
    let message = GENERIC;
    try {
      const data: unknown = await response.json();
      if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
        message = data.error;
      }
    } catch {
      // Keep the generic message.
    }
    throw new AiError(message);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let finished = false;

  const handle = (raw: string) => {
    if (!raw.trim()) return;
    const line = JSON.parse(raw) as AiStreamLine;
    if (line.t === "d") {
      text += line.v;
      options.onText(text);
    } else if (line.t === "error") {
      throw new AiError(line.message);
    } else {
      finished = true;
    }
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let newline = buffer.indexOf("\n");
    while (newline !== -1) {
      handle(buffer.slice(0, newline));
      buffer = buffer.slice(newline + 1);
      newline = buffer.indexOf("\n");
    }
  }
  handle(buffer);

  if (!finished) {
    throw new AiError("The AI response was cut off before it finished. Please try again.");
  }
  if (!text.trim()) {
    throw new AiError("The AI returned an empty response. Please try again.");
  }
  return text;
}

export function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
