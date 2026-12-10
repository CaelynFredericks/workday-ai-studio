import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { AiDisclaimer } from "@/components/app/ai-disclaimer";
import { BrandMark } from "@/components/app/brand-mark";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { copyText, toolSearch } from "@/lib/tools";
import {
  clearChat,
  messageText,
  retryChat,
  sendChat,
  stopChat,
  updateChatMessage,
  useWorkspace,
} from "@/lib/workspace-store";

export const Route = createFileRoute("/chat")({
  validateSearch: toolSearch,
  head: () => ({
    meta: [
      { title: "AI Workplace Chatbot | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Ask workplace questions, get help with tasks and brainstorm ideas with a context-aware AI assistant.",
      },
      { property: "og:title", content: "AI Workplace Chatbot" },
      {
        property: "og:description",
        content: "Ask workplace questions, get help with tasks and brainstorm ideas with a context-aware AI assistant.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

const STARTERS = [
  "Help me prioritise my tasks for this week",
  "How do I give constructive feedback to a colleague?",
  "Give me ideas to make our weekly stand-up more useful",
  "Draft an agenda for a 30-minute project kickoff",
];

function ChatPage() {
  const search = Route.useSearch();
  const { chat, chatStatus, chatError } = useWorkspace();
  const [input, setInput] = useState(search.q ?? "");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const busy = chatStatus === "submitted" || chatStatus === "streaming";

  useEffect(() => {
    if (!busy && !editingId) document.getElementById("chat-input")?.focus();
  }, [busy, editingId]);

  const submit = (text: string) => {
    if (!text.trim() || busy) return;
    setInput("");
    void sendChat(text);
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-3.5rem)] w-full max-w-4xl flex-col px-3 pb-3 sm:px-6">
      <div className="flex items-center gap-3 py-3">
        <BrandMark className="size-9" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold sm:text-xl">AI Workplace Chatbot</h1>
          <p className="truncate text-xs text-muted-foreground">
            Remembers this conversation, saved on this device only
          </p>
        </div>
        <Button variant="outline" size="sm" disabled={chat.length === 0} onClick={clearChat}>
          <Trash2 aria-hidden /> Clear
        </Button>
      </div>

      <div className="surface-card flex min-h-0 flex-1 flex-col overflow-hidden">
        <Conversation className="min-h-0">
          <ConversationContent className="gap-6 p-4 sm:p-6">
            {chat.length === 0 && (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <BrandMark className="size-14" />
                <div>
                  <h2 className="text-xl font-semibold">How can I help with your work today?</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Ask a question, hand over a task or brainstorm ideas.
                  </p>
                </div>
                <div className="grid w-full max-w-xl gap-2 sm:grid-cols-2">
                  {STARTERS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => submit(starter)}
                      className="rounded-xl border border-border bg-silver-gradient px-3 py-2.5 text-left text-sm transition-colors hover:border-gold"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chat.map((message) => {
              const text = messageText(message);
              const isUser = message.role === "user";
              return (
                <Message key={message.id} from={isUser ? "user" : "assistant"}>
                  <MessageContent className="group-[.is-user]:bg-foreground group-[.is-user]:text-background">
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{text}</p>
                    ) : editingId === message.id ? (
                      <Textarea
                        aria-label="Edit response"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        className="min-h-48 w-[min(80vw,40rem)]"
                      />
                    ) : (
                      message.parts.map((part, index) =>
                        part.type === "text" ? (
                          <MessageResponse key={index}>{part.text}</MessageResponse>
                        ) : null,
                      )
                    )}
                  </MessageContent>
                  {!isUser && !(busy && message === chat.at(-1)) && (
                    <div className="flex gap-1">
                      {editingId === message.id ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            updateChatMessage(message.id, draft);
                            setEditingId(null);
                          }}
                        >
                          <Check aria-hidden /> Save
                        </Button>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground"
                            onClick={async () => {
                              if (await copyText(text)) toast.success("Copied to clipboard");
                              else toast.error("Couldn't copy. Select the text and copy it manually.");
                            }}
                          >
                            <Copy aria-hidden /> Copy
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground"
                            onClick={() => {
                              setDraft(text);
                              setEditingId(message.id);
                            }}
                          >
                            <Pencil aria-hidden /> Edit
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </Message>
              );
            })}

            {chatStatus === "submitted" && <Shimmer>Thinking…</Shimmer>}

            {chatStatus === "error" && chatError && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                <p className="min-w-0 flex-1">{chatError}</p>
                <Button variant="outline" size="sm" onClick={() => void retryChat()}>
                  <RotateCcw aria-hidden /> Try again
                </Button>
              </div>
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <div className="border-t border-border p-3">
          <PromptInput onSubmit={(message) => submit(message.text)}>
            <PromptInputTextarea
              id="chat-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask a workplace question…"
            />
            <PromptInputFooter className="justify-end">
              <PromptInputSubmit
                status={chatStatus === "error" ? "ready" : chatStatus}
                disabled={!busy && !input.trim()}
                onStop={stopChat}
              />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </div>
      <AiDisclaimer compact className="pt-2" />
    </div>
  );
}
