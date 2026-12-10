import { LayoutDashboard, Mail, MessagesSquare, Search, type LucideIcon } from "lucide-react";

import type { ToolId } from "./workspace-store";

export interface ToolInfo {
  id: ToolId;
  to: "/email" | "/research" | "/chat";
  title: string;
  short: string;
  description: string;
  action: string;
  icon: LucideIcon;
}

export const TOOLS: ToolInfo[] = [
  {
    id: "email",
    to: "/email",
    title: "Smart Email Generator",
    short: "Email",
    description:
      "Turn a few notes into a personalised, professional email in a formal, friendly or persuasive tone.",
    action: "Write an email",
    icon: Mail,
  },
  {
    id: "research",
    to: "/research",
    title: "AI Research Assistant",
    short: "Research",
    description:
      "Give it a topic, an article or a web link and get a summary, key insights and practical recommendations.",
    action: "Start research",
    icon: Search,
  },
  {
    id: "chat",
    to: "/chat",
    title: "AI Workplace Chatbot",
    short: "Chat",
    description:
      "Ask workplace questions, get help with tasks and brainstorm ideas in a conversation that remembers context.",
    action: "Open chat",
    icon: MessagesSquare,
  },
];

export const DASHBOARD_ICON = LayoutDashboard;

export function toolById(id: ToolId): ToolInfo {
  const tool = TOOLS.find((item) => item.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}

/** Optional values a tool page reads from its address: a starting prompt or a saved item to reopen. */
export function toolSearch(search: Record<string, unknown>): { q?: string; item?: string } {
  const out: { q?: string; item?: string } = {};
  const q = search["q"];
  const item = search["item"];
  if (typeof q === "string" && q.trim()) out.q = q.slice(0, 600);
  if (typeof item === "string" && item.trim()) out.item = item.slice(0, 80);
  return out;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
