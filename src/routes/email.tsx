import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";

import { PageIntro } from "@/components/app/page-intro";
import {
  GenerateButton,
  OutputCard,
  ToolFooter,
  useGenerator,
} from "@/components/app/tool-workspace";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TONES, type Tone } from "@/lib/ai-types";
import { joinEmail, splitEmail } from "@/lib/email-format";
import { toolSearch } from "@/lib/tools";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/email")({
  validateSearch: toolSearch,
  head: () => ({
    meta: [
      { title: "Smart Email Generator | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Generate personalised professional emails in a formal, friendly or persuasive tone.",
      },
      { property: "og:title", content: "Smart Email Generator" },
      {
        property: "og:description",
        content: "Generate personalised professional emails in a formal, friendly or persuasive tone.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmailPage,
});

const TONE_LABELS: Record<Tone, string> = {
  formal: "Formal",
  friendly: "Friendly",
  persuasive: "Persuasive",
};

function EmailPage() {
  const search = Route.useSearch();
  const [instructions, setInstructions] = useState(search.q ?? "");
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [tone, setTone] = useState<Tone>("formal");
  const gen = useGenerator("email", search.item);
  const { subject, body } = splitEmail(gen.output);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageIntro
        icon={Mail}
        title="Smart Email Generator"
        description="Describe what you need to say. The AI writes a personalised email you can edit and copy."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <form
          className="surface-card flex min-w-0 flex-col gap-4 p-4 sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            void gen.generate(
              { kind: "email", instructions, tone, recipient, sender },
              instructions.trim().slice(0, 90),
              `${TONE_LABELS[tone]} tone`,
            );
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="email-instructions">What should the email say?</Label>
            <Textarea
              id="email-instructions"
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder="e.g. Thank Priya for yesterday's demo, confirm we want the annual plan, and ask for a contract by Friday."
              className="min-h-36"
              maxLength={4000}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email-recipient">Recipient (optional)</Label>
              <Input
                id="email-recipient"
                value={recipient}
                onChange={(event) => setRecipient(event.target.value)}
                placeholder="Priya, Account Manager"
                maxLength={200}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-sender">Your name (optional)</Label>
              <Input
                id="email-sender"
                value={sender}
                onChange={(event) => setSender(event.target.value)}
                placeholder="Alex Morgan"
                maxLength={200}
              />
            </div>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Tone</legend>
            <div className="grid grid-cols-3 gap-2">
              {TONES.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={tone === option}
                  onClick={() => setTone(option)}
                  className={cn(
                    "rounded-xl border px-2 py-2 text-sm font-medium transition-colors",
                    tone === option
                      ? "border-gold bg-gold-soft text-accent-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-secondary",
                  )}
                >
                  {TONE_LABELS[option]}
                </button>
              ))}
            </div>
          </fieldset>
          <GenerateButton
            busy={gen.busy}
            disabled={instructions.trim().length < 3}
            label="Generate email"
            onStop={gen.stop}
          />
        </form>

        <OutputCard
          title="Your email"
          busy={gen.busy}
          error={gen.error}
          hasOutput={gen.output.length > 0}
          copyValue={gen.output}
          onClear={gen.clear}
          emptyText="Your AI-written email will appear here, ready to edit."
        >
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="email-subject">Subject</Label>
              <Input
                id="email-subject"
                value={subject}
                readOnly={gen.busy}
                onChange={(event) => gen.setOutput(joinEmail(event.target.value, body))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-body">Message</Label>
              <Textarea
                id="email-body"
                value={body}
                readOnly={gen.busy}
                onChange={(event) => gen.setOutput(joinEmail(subject, event.target.value))}
                className="min-h-80 leading-relaxed"
              />
            </div>
          </div>
        </OutputCard>
      </div>

      <ToolFooter recent={gen.recent} emptyText="Emails you generate will be listed here." />
    </div>
  );
}
