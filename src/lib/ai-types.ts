import { z } from "zod";

// Shared between the browser and the server route: the shape of every AI request.
export const TONES = ["formal", "friendly", "persuasive"] as const;
export type Tone = (typeof TONES)[number];

export const emailRequestSchema = z.object({
  kind: z.literal("email"),
  instructions: z.string().trim().min(3).max(4000),
  tone: z.enum(TONES),
  recipient: z.string().trim().max(200).default(""),
  sender: z.string().trim().max(200).default(""),
});

export const researchRequestSchema = z.object({
  kind: z.literal("research"),
  mode: z.enum(["topic", "article", "url"]),
  source: z.string().trim().min(3).max(40000),
  focus: z.string().trim().max(500).default(""),
});

export const chatRequestSchema = z.object({
  kind: z.literal("chat"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(20000),
      }),
    )
    .min(1)
    .max(200),
});

export const aiRequestSchema = z.discriminatedUnion("kind", [
  emailRequestSchema,
  researchRequestSchema,
  chatRequestSchema,
]);

export type AiRequest = z.infer<typeof aiRequestSchema>;
export type AiRequestInput = z.input<typeof aiRequestSchema>;

/** One line of the newline-delimited JSON stream the server route sends back. */
export type AiStreamLine =
  | { t: "d"; v: string }
  | { t: "done" }
  | { t: "error"; message: string };
