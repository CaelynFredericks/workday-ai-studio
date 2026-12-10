import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { AiDisclaimer } from "@/components/app/ai-disclaimer";
import { RecentList } from "@/components/app/recent-list";
import { Button } from "@/components/ui/button";
import { TOOLS } from "@/lib/tools";
import { clearActivity, useWorkspace } from "@/lib/workspace-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Your workspace for AI-written emails, research briefs and workplace answers.",
      },
      { property: "og:title", content: "AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content: "Your workspace for AI-written emails, research briefs and workplace answers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const QUICK_ACTIONS = [
  { to: "/email", q: "Follow up after a client meeting and confirm the agreed next steps" },
  { to: "/email", q: "Politely decline a meeting and propose an alternative time" },
  { to: "/research", q: "Best practices for running effective hybrid team meetings" },
  { to: "/research", q: "How to measure team productivity without micromanaging" },
  { to: "/chat", q: "Help me prioritise my tasks for this week" },
  { to: "/chat", q: "Give me ideas to make our weekly stand-up more useful" },
] as const;

function Dashboard() {
  const { activity } = useWorkspace();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <section className="rounded-3xl border border-border bg-hero-gradient p-6 shadow-soft sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
          Your AI workspace
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold text-foreground sm:text-4xl">
          Welcome. Let's get your best work done faster.
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
          Write emails, research anything and get clear answers, all powered by real AI.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className="bg-gold-gradient font-semibold shadow-gold hover:opacity-95">
            <Link to="/email">
              Write an email <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/chat">Ask the assistant</Link>
          </Button>
        </div>
      </section>

      <section aria-label="Tools" className="grid gap-4 md:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.id}
            to={tool.to}
            className="surface-card group flex flex-col p-5 transition-transform hover:-translate-y-0.5 hover:border-gold"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-deep">
              <tool.icon className="size-5" aria-hidden />
            </span>
            <h2 className="mt-4 text-lg font-semibold">{tool.title}</h2>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{tool.description}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-gold-deep">
              {tool.action} <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-card p-4 sm:p-6" aria-label="Quick actions">
          <h2 className="text-lg font-semibold">Quick actions</h2>
          <p className="text-sm text-muted-foreground">Start with a ready-made prompt.</p>
          <ul className="mt-4 grid gap-2">
            {QUICK_ACTIONS.map((action) => {
              const tool = TOOLS.find((item) => item.to === action.to);
              return (
                <li key={action.q}>
                  <Link
                    to={action.to}
                    search={{ q: action.q }}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-silver-gradient px-3 py-2.5 text-sm transition-colors hover:border-gold"
                  >
                    {tool && <tool.icon className="size-4 text-gold-deep" aria-hidden />}
                    <span className="min-w-0">{action.q}</span>
                    <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="surface-card p-4 sm:p-6" aria-label="Recent activity">
          <div className="flex items-center gap-2">
            <h2 className="mr-auto text-lg font-semibold">Recent activity</h2>
            {activity.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => clearActivity()}>
                Clear all
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">Saved in this browser only.</p>
          <div className="mt-3">
            <RecentList
              items={activity.slice(0, 7)}
              showTool
              empty="Nothing yet. Your emails, research briefs and questions will appear here."
            />
          </div>
        </section>
      </div>

      <AiDisclaimer />
    </div>
  );
}
