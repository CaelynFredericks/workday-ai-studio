import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { MessageResponse } from "@/components/ai-elements/message";
import { PageIntro } from "@/components/app/page-intro";
import {
  GenerateButton,
  OutputCard,
  ToolFooter,
  useGenerator,
} from "@/components/app/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toolSearch } from "@/lib/tools";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/research")({
  validateSearch: toolSearch,
  head: () => ({
    meta: [
      { title: "AI Research Assistant | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Summaries, key insights and practical recommendations from a topic, article or web link.",
      },
      { property: "og:title", content: "AI Research Assistant" },
      {
        property: "og:description",
        content: "Summaries, key insights and practical recommendations from a topic, article or web link.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResearchPage,
});

type Mode = "topic" | "article" | "url";
const MODES: { id: Mode; label: string; field: string; placeholder: string }[] = [
  { id: "topic", label: "Topic", field: "Topic to research", placeholder: "e.g. Running effective hybrid team meetings" },
  { id: "article", label: "Article", field: "Paste the article text", placeholder: "Paste the full text of an article, report or document…" },
  { id: "url", label: "Web link", field: "Web page address", placeholder: "https://example.com/article" },
];

function ResearchPage() {
  const search = Route.useSearch();
  const [mode, setMode] = useState<Mode>("topic");
  const [source, setSource] = useState(search.q ?? "");
  const [focus, setFocus] = useState("");
  const [editing, setEditing] = useState(false);
  const gen = useGenerator("research", search.item);
  const current = MODES.find((item) => item.id === mode) ?? MODES[0];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageIntro
        icon={Search}
        title="AI Research Assistant"
        description="Enter a topic, paste an article or share a link to get a summary, key insights and recommendations."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <form
          className="surface-card flex min-w-0 flex-col gap-4 self-start p-4 sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            setEditing(false);
            void gen.generate(
              { kind: "research", mode, source, focus },
              source.trim().slice(0, 90),
              `From ${current?.label.toLowerCase() ?? "topic"}`,
            );
          }}
        >
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Source type">
            {MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={mode === item.id}
                onClick={() => {
                  setMode(item.id);
                  setSource("");
                }}
                className={cn(
                  "rounded-xl border px-2 py-2 text-sm font-medium transition-colors",
                  mode === item.id
                    ? "border-gold bg-gold-soft text-accent-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <Label htmlFor="research-source">{current?.field}</Label>
            {mode === "article" ? (
              <Textarea
                id="research-source"
                value={source}
                onChange={(event) => setSource(event.target.value)}
                placeholder={current?.placeholder}
                className="min-h-56"
                maxLength={40000}
              />
            ) : (
              <Input
                id="research-source"
                value={source}
                onChange={(event) => setSource(event.target.value)}
                placeholder={current?.placeholder}
                inputMode={mode === "url" ? "url" : "text"}
                maxLength={2000}
              />
            )}
            {mode === "topic" && (
              <p className="text-xs text-muted-foreground">
                Topics are answered from the AI's general knowledge, not a live web search.
              </p>
            )}
            {mode === "url" && (
              <p className="text-xs text-muted-foreground">
                Works with public pages. If a site blocks reading, paste the article text instead.
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="research-focus">What matters most to you? (optional)</Label>
            <Input
              id="research-focus"
              value={focus}
              onChange={(event) => setFocus(event.target.value)}
              placeholder="e.g. Implications for a 20-person sales team"
              maxLength={500}
            />
          </div>
          <GenerateButton
            busy={gen.busy}
            disabled={source.trim().length < 3}
            label="Generate research brief"
            onStop={gen.stop}
          />
        </form>

        <OutputCard
          title="Research brief"
          busy={gen.busy}
          error={gen.error}
          hasOutput={gen.output.length > 0}
          copyValue={gen.output}
          onClear={gen.clear}
          emptyText="Your summary, key insights and recommendations will appear here."
          toolbar={
            <Button
              variant="outline"
              size="sm"
              disabled={!gen.output || gen.busy}
              onClick={() => setEditing((value) => !value)}
            >
              {editing ? "Preview" : "Edit"}
            </Button>
          }
        >
          {editing ? (
            <Textarea
              aria-label="Edit research brief"
              value={gen.output}
              onChange={(event) => gen.setOutput(event.target.value)}
              className="min-h-[28rem] font-mono text-sm leading-relaxed"
            />
          ) : (
            <MessageResponse className="text-sm leading-relaxed">{gen.output}</MessageResponse>
          )}
        </OutputCard>
      </div>

      <ToolFooter recent={gen.recent} emptyText="Research briefs you generate will be listed here." />
    </div>
  );
}
