/** Splits the model's "Subject: ..." first line from the email body. */
export function splitEmail(raw: string): { subject: string; body: string } {
  const text = raw.replace(/^\s+/, "");
  const match = /^subject:\s*(.*)(?:\r?\n|$)/i.exec(text);
  if (!match) return { subject: "", body: text };
  return {
    subject: (match[1] ?? "").trim(),
    body: text.slice(match[0].length).replace(/^\s+/, ""),
  };
}

export function joinEmail(subject: string, body: string): string {
  return subject.trim() ? `Subject: ${subject.trim()}\n\n${body}` : body;
}
