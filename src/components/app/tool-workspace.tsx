import { Copy, Eraser, Loader2, Square, Wand2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { AiDisclaimer } from "@/components/app/ai-disclaimer";
import { RecentList } from "@/components/app/recent-list";
import { Button } from "@/components/ui/button";
import { AiError, isAbort, streamAi } from "@/lib/ai-client";
import type { AiRequestInput } from "@/lib/ai-types";
import { copyText } from "@/lib/tools";
import {
  addActivity,
  updateActivityContent,
  useWorkspace,
  type ToolId,
} from "@/lib/workspace-store";

/** Shared generate / edit / copy / clear behaviour for the email and research tools. */
export function useGenerator(tool: ToolId, itemId: string | undefined) {
  const { activity, hydrated } = useWorkspace();
  const [output, setOutputState] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savedId = useRef<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const opened = useRef<string | null>(null);

  // Reopen a saved item chosen from the history list.
  useEffect(() => {
    if (!hydrated || !itemId || opened.current === itemId) return;
    const item = activity.find((entry) => entry.id === itemId && entry.tool === tool);
    if (!item) return;
    opened.current = itemId;
    savedId.current = item.id;
    setOutputState(item.content);
  }, [hydrated, itemId, activity, tool]);

  const setOutput = (value: string) => {
    setOutputState(value);
    if (savedId.current) updateActivityContent(savedId.current, value);
  };

  const generate = async (request: AiRequestInput, title: string, detail: string) => {
    const controller = new AbortController();
    abort.current = controller;
    savedId.current = null;
    setBusy(true);
    setError(null);
    setOutputState("");
    try {
      const full = await streamAi(request, { signal: controller.signal, onText: setOutputState });
      savedId.current = addActivity({ tool, title, detail, content: full });
    } catch (err) {
      if (!isAbort(err)) {
        setError(
          err instanceof AiError
            ? err.message
            : "Something went wrong, so no response was generated. Please try again.",
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return {
    output,
    setOutput,
    busy,
    error,
    generate,
    stop: () => abort.current?.abort(),
    clear: () => {
      savedId.current = null;
      setOutputState("");
      setError(null);
    },
    recent: activity.filter((entry) => entry.tool === tool),
  };
}

export function GenerateButton({
  busy,
  disabled,
  label,
  onStop,
}: {
  busy: boolean;
  disabled: boolean;
  label: string;
  onStop: () => void;
}) {
  return busy ? (
    <Button type="button" variant="outline" className="w-full" onClick={onStop}>
      <Square aria-hidden /> Stop
    </Button>
  ) : (
    <Button
      type="submit"
      disabled={disabled}
      className="w-full bg-gold-gradient font-semibold shadow-gold hover:opacity-95"
    >
      <Wand2 aria-hidden /> {label}
    </Button>
  );
}

export function OutputCard({
  title,
  busy,
  error,
  hasOutput,
  copyValue,
  onClear,
  emptyText,
  toolbar,
  children,
}: {
  title: string;
  busy: boolean;
  error: string | null;
  hasOutput: boolean;
  copyValue: string;
  onClear: () => void;
  emptyText: string;
  toolbar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="surface-card flex min-w-0 flex-col p-4 sm:p-6" aria-label={title}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-lg font-semibold">{title}</h2>
        {busy && (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
            <Loader2 className="size-3.5 animate-spin" aria-hidden /> Writing…
          </span>
        )}
        {toolbar}
        <Button
          variant="outline"
          size="sm"
          disabled={!hasOutput}
          onClick={async () => {
            const ok = await copyText(copyValue);
            if (ok) toast.success("Copied to clipboard");
            else toast.error("Couldn't copy. Select the text and copy it manually.");
          }}
        >
          <Copy aria-hidden /> Copy
        </Button>
        <Button variant="ghost" size="sm" disabled={!hasOutput || busy} onClick={onClear}>
          <Eraser aria-hidden /> Clear
        </Button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="mt-4 min-w-0 flex-1">
        {hasOutput || busy ? (
          children
        ) : (
          <p className="flex min-h-56 items-center justify-center rounded-xl border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
            {emptyText}
          </p>
        )}
      </div>
    </section>
  );
}

export function ToolFooter({
  recent,
  emptyText,
}: {
  recent: ReturnType<typeof useGenerator>["recent"];
  emptyText: string;
}) {
  return (
    <>
      <section className="surface-card p-4 sm:p-6" aria-label="Recent history">
        <h2 className="text-lg font-semibold">Recent on this device</h2>
        <div className="mt-3">
          <RecentList items={recent.slice(0, 6)} empty={emptyText} />
        </div>
      </section>
      <AiDisclaimer />
    </>
  );
}
