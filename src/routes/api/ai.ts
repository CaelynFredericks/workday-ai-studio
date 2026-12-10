import { createFileRoute } from "@tanstack/react-router";

import { aiRequestSchema } from "@/lib/ai-types";

// Streams AI output for the three tools. Called only by the app's own screens.
export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return Response.json({ error: "The request could not be read." }, { status: 400 });
        }

        const parsed = aiRequestSchema.safeParse(json);
        if (!parsed.success) {
          return Response.json(
            { error: "Some of the text is missing or too long. Shorten it and try again." },
            { status: 400 },
          );
        }

        const { runAi } = await import("@/lib/ai.server");
        return runAi(parsed.data, request.signal);
      },
    },
  },
});
