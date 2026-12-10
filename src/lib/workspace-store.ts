import type { UIMessage } from "ai";
import { useEffect, useSyncExternalStore } from "react";

import { AiError, isAbort, streamAi } from "./ai-client";

/**
 * Everything the app remembers lives here and is saved in this browser only
 * (localStorage). There is no account and no server-side storage.
 */
export type ToolId = "email" | "research" | "chat";

export interface ActivityItem {
  id: string;
  tool: ToolId;
  title: string;
  detail: string;
  /** The generated (and possibly edited) output; empty for chat entries. */
  content: string;
  at: number;
}

export type ChatStatus = "ready" | "submitted" | "streaming" | "error";

interface WorkspaceState {
  hydrated: boolean;
  activity: ActivityItem[];
  chat: UIMessage[];
  chatStatus: ChatStatus;
  chatError: string | null;
}

const ACTIVITY_KEY = "awpa.activity.v1";
const CHAT_KEY = "awpa.chat.v1";
const MAX_ACTIVITY = 30;

const initialState: WorkspaceState = {
  hydrated: false,
  activity: [],
  chat: [],
  chatStatus: "ready",
  chatError: null,
};

let state = initialState;
const listeners = new Set<() => void>();
let chatAbort: AbortController | null = null;

function setState(patch: Partial<WorkspaceState>) {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

function save(key: string, value: unknown) {
  if (!state.hydrated) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: keep working for this session only.
  }
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function hydrate() {
  if (state.hydrated || typeof window === "undefined") return;
  setState({
    hydrated: true,
    activity: load<ActivityItem[]>(ACTIVITY_KEY, []),
    chat: load<UIMessage[]>(CHAT_KEY, []),
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useWorkspace(): WorkspaceState {
  useEffect(hydrate, []);
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initialState,
  );
}

function newId(): string {
  return crypto.randomUUID();
}

export function addActivity(item: Omit<ActivityItem, "id" | "at">): string {
  const id = newId();
  const activity = [{ ...item, id, at: Date.now() }, ...state.activity].slice(0, MAX_ACTIVITY);
  setState({ activity });
  save(ACTIVITY_KEY, activity);
  return id;
}

export function updateActivityContent(id: string, content: string) {
  const activity = state.activity.map((item) => (item.id === id ? { ...item, content } : item));
  setState({ activity });
  save(ACTIVITY_KEY, activity);
}

export function removeActivity(id: string) {
  const activity = state.activity.filter((item) => item.id !== id);
  setState({ activity });
  save(ACTIVITY_KEY, activity);
}

export function clearActivity(tool?: ToolId) {
  const activity = tool ? state.activity.filter((item) => item.tool !== tool) : [];
  setState({ activity });
  save(ACTIVITY_KEY, activity);
}

export function messageText(message: UIMessage): string {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
}

function textMessage(role: "user" | "assistant", text: string, id = newId()): UIMessage {
  return { id, role, parts: [{ type: "text", text }] };
}

/** Adds the question, sends the whole conversation to the AI and streams the reply into the store. */
export async function sendChat(text: string) {
  const question = text.trim();
  if (!question || isChatBusy()) return;
  await runChat([...state.chat, textMessage("user", question)], question);
}

/** Asks again for a reply to the last question after a failure. */
export async function retryChat() {
  const last = state.chat.at(-1);
  if (!last || last.role !== "user" || isChatBusy()) return;
  await runChat(state.chat, messageText(last));
}

function isChatBusy() {
  return state.chatStatus === "submitted" || state.chatStatus === "streaming";
}

async function runChat(history: UIMessage[], question: string) {
  setState({ chat: history, chatStatus: "submitted", chatError: null });
  save(CHAT_KEY, history);

  const replyId = newId();
  const controller = new AbortController();
  chatAbort = controller;

  try {
    await streamAi(
      {
        kind: "chat",
        messages: history.map((message) => ({
          role: message.role === "assistant" ? "assistant" : "user",
          content: messageText(message),
        })),
      },
      {
        signal: controller.signal,
        onText: (full) => {
          if (controller.signal.aborted) return;
          setState({
            chat: [...history, textMessage("assistant", full, replyId)],
            chatStatus: "streaming",
          });
        },
      },
    );
    if (controller.signal.aborted) return;
    setState({ chatStatus: "ready" });
    addActivity({
      tool: "chat",
      title: question.length > 90 ? `${question.slice(0, 90)}…` : question,
      detail: "Asked the assistant",
      content: "",
    });
  } catch (error) {
    if (controller.signal.aborted || isAbort(error)) {
      if (chatAbort === controller) setState({ chatStatus: "ready" });
    } else {
      setState({
        chatStatus: "error",
        chatError:
          error instanceof AiError
            ? error.message
            : "Something went wrong, so no response was generated. Please try again.",
      });
    }
  } finally {
    if (chatAbort === controller) {
      chatAbort = null;
      save(CHAT_KEY, state.chat);
    }
  }
}

export function stopChat() {
  chatAbort?.abort();
}

export function clearChat() {
  chatAbort?.abort();
  chatAbort = null;
  setState({ chat: [], chatStatus: "ready", chatError: null });
  save(CHAT_KEY, []);
}

export function updateChatMessage(id: string, text: string) {
  const chat = state.chat.map((message) =>
    message.id === id ? textMessage(message.role === "assistant" ? "assistant" : "user", text, id) : message,
  );
  setState({ chat });
  save(CHAT_KEY, chat);
}
