import { Link, useRouterState } from "@tanstack/react-router";
import { HardDrive, MessagesSquare } from "lucide-react";
import type { ReactNode } from "react";

import { BrandMark } from "@/components/app/brand-mark";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { DASHBOARD_ICON, TOOLS } from "@/lib/tools";

const NAV = [
  { to: "/" as const, title: "Dashboard", icon: DASHBOARD_ICON },
  ...TOOLS.map((tool) => ({ to: tool.to, title: tool.title, icon: tool.icon })),
];

function usePathname() {
  return useRouterState({ select: (router) => router.location.pathname });
}

function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-4">
        <Link
          to="/"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-3 overflow-hidden rounded-xl"
        >
          <BrandMark className="size-8" />
          <span className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="block truncate font-display text-[15px] font-semibold text-foreground">
              AI Workplace
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              Productivity Assistant
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {NAV.map((item) => {
                const active = pathname === item.to;
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                      className="h-10 rounded-xl data-[active=true]:bg-sidebar-accent data-[active=true]:font-semibold data-[active=true]:text-sidebar-accent-foreground"
                    >
                      <Link to={item.to} onClick={() => setOpenMobile(false)}>
                        <item.icon className={active ? "text-gold-deep" : undefined} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 group-data-[collapsible=icon]:hidden">
        <div className="rounded-xl border border-sidebar-border bg-silver-gradient p-3 text-xs text-muted-foreground">
          <p className="flex items-center gap-2 font-semibold text-foreground">
            <HardDrive className="size-3.5 text-gold-deep" aria-hidden />
            Private to this device
          </p>
          <p className="mt-1">
            No account needed. Your history is kept only in this browser and can be cleared anytime.
          </p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function TopBar() {
  const pathname = usePathname();
  const current = NAV.find((item) => item.to === pathname);

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:px-5">
      <SidebarTrigger className="shrink-0" />
      <div className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden />
      <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
        {current?.title ?? "AI Workplace Productivity Assistant"}
      </p>
      <nav aria-label="Tools" className="hidden items-center gap-1 md:flex">
        {TOOLS.map((tool) => (
          <Button
            key={tool.id}
            asChild
            variant="ghost"
            size="sm"
            className={
              pathname === tool.to ? "bg-accent text-accent-foreground" : "text-muted-foreground"
            }
          >
            <Link to={tool.to}>{tool.short}</Link>
          </Button>
        ))}
      </nav>
      {pathname !== "/chat" && (
        <Button asChild size="sm" className="shrink-0 bg-gold-gradient shadow-gold hover:opacity-95">
          <Link to="/chat">
            <MessagesSquare aria-hidden />
            <span className="hidden sm:inline">Ask the assistant</span>
            <span className="sm:hidden">Ask</span>
          </Link>
        </Button>
      )}
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-dvh w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
