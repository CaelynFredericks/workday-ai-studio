import { describe, expect, it } from "vitest";

import { joinEmail, splitEmail } from "@/lib/email-format";
import { parsePublicUrl } from "@/lib/url-safety";

describe("parsePublicUrl", () => {
  it("accepts public websites, with or without the scheme", () => {
    expect(parsePublicUrl("https://example.com/article")?.hostname).toBe("example.com");
    expect(parsePublicUrl("example.com/post")?.protocol).toBe("https:");
  });

  it("rejects private, local and non-web addresses", () => {
    for (const bad of [
      "http://localhost:3000",
      "http://127.0.0.1/",
      "http://169.254.169.254/latest/meta-data",
      "http://[::1]/",
      "http://intranet/",
      "http://printer.local/",
      "ftp://example.com/file",
      "file:///etc/passwd",
      "https://user:pass@example.com",
      "https://example.com:8443/",
      "",
    ]) {
      expect(parsePublicUrl(bad), bad).toBeNull();
    }
  });
});

describe("splitEmail", () => {
  it("separates the subject line from the body", () => {
    expect(splitEmail("Subject: Q3 follow-up\n\nHi Ana,\n\nThanks.")).toEqual({
      subject: "Q3 follow-up",
      body: "Hi Ana,\n\nThanks.",
    });
  });

  it("keeps everything as body when there is no subject line", () => {
    expect(splitEmail("Hi Ana,")).toEqual({ subject: "", body: "Hi Ana," });
  });

  it("round-trips through joinEmail", () => {
    const joined = joinEmail("Hello", "Body text");
    expect(splitEmail(joined)).toEqual({ subject: "Hello", body: "Body text" });
  });
});
