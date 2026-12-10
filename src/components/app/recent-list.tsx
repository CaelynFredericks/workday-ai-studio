import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toolById } from "@/lib/tools";
import { removeActivity, type ActivityItem } from "@/lib/workspace-store";

/** A list of saved items. Each row opens the item in its tool; the bin removes it from this device. */
export function RecentList({
  items,
  empty,
  showTool = false,
}: {
  items: ActivityItem[];
  empty: string;
  showTool?: boolean;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
        {empty}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {items.map((item) => {
        const tool = toolById(item.tool);
        const body = (
          <>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-gold-deep">
              <tool.icon className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-foreground">{item.title}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {showTool ? `${tool.short} · ` : ""}
                {item.detail} · {formatDistanceToNow(item.at, { addSuffix: true })}
              </span>
            </span>
          </>
        );
        const rowClass =
          "flex min-w-0 items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-accent/60";
        return (
          <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 py-1">
            {item.tool === "chat" ? (
              <Link to="/chat" className={rowClass}>
                {body}
              </Link>
            ) : (
              <Link to={tool.to} search={{ item: item.id }} className={rowClass}>
                {body}
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              className="shrink-0 text-muted-foreground hover:text-destructive"
              aria-label={`Remove "${item.title}" from history`}
              onClick={() => removeActivity(item.id)}
            >
              <Trash2 aria-hidden />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
