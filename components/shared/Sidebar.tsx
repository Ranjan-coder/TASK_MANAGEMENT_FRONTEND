"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import { useUIStore } from "@/store/uiStore";
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  Bell,
  Settings,
  ShieldAlert,
  MessageSquare,
  Megaphone,
  Package,
  FolderKanban,
  Timer,
  Flag,
  ShieldHalf,
  Gauge,
  TrendingUp,
  Contact,
  PhoneCall,
  Quote,
  Lock,
  IndianRupee,
  Gift,
  Network,
  GitBranch,
  Building2,
  Globe,
  CalendarCheck,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { can, ROLE_LABELS } from "@/lib/permissions";
import { canOpenPage } from "@/lib/modules";
import { ProductLogo, useAppName } from "@/lib/brand";
import type { Permission } from "@/types";

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const appName = useAppName();
  const totalUnread = useChatStore((s) => s.totalUnread);
  const isMobileSidebarOpen = useUIStore((s) => s.isMobileSidebarOpen);
  const setMobileSidebarOpen = useUIStore((s) => s.setMobileSidebarOpen);

  // The product owner's menu: their console and account settings only
  const PLATFORM_OWNER_NAV = new Set(["/platform", "/platform/structure", "/platform/workflows", "/notifications", "/settings"]);
  const navItems = [
    { label: "Organisations", href: "/platform", icon: Globe, roles: ["platform_owner"] },
    { label: "Standard structure", href: "/platform/structure", icon: Network, roles: ["platform_owner"] },
    { label: "Standard workflows", href: "/platform/workflows", icon: GitBranch, roles: ["platform_owner"] },
    // Customers and marketing have no access to tasks/dashboard (enforced by the API too)
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["superadmin", "admin", "user"] },
    { label: "Tasks", href: "/tasks", icon: CheckSquare, roles: ["superadmin", "admin", "user"] },
    { label: "Chat", href: "/chat", icon: MessageSquare, badge: totalUnread },
    { label: "Overview", href: "/admin/overview", icon: Gauge, roles: ["superadmin", "admin"], perms: ["performance.view"] },
    { label: "Customers", href: "/admin/customers", icon: Contact, roles: ["superadmin", "admin"] },
    { label: "Projects", href: "/admin/projects", icon: FolderKanban, roles: ["superadmin", "admin"], perms: ["projects.view"] },
    { label: "Reports", href: "/admin/reports", icon: Flag, roles: ["superadmin", "admin"] },
    { label: "Moderation", href: "/admin/moderation", icon: ShieldHalf, roles: ["superadmin", "admin"] },
    { label: "Payments", href: "/admin/payments", icon: IndianRupee, roles: ["superadmin", "admin"], perms: ["payments.view", "payments.confirm"] },
    { label: "Referrals", href: "/admin/referrals", icon: Gift, roles: ["superadmin", "admin"] },
    { label: "Performance", href: "/admin/performance", icon: TrendingUp, roles: ["superadmin", "admin"], perms: ["performance.view"] },
    { label: "Privacy", href: "/admin/privacy", icon: Lock, roles: ["superadmin", "admin"] },
    { label: "Reply times", href: "/admin/reply-times", icon: Timer, roles: ["superadmin", "admin"] },
    { label: "Campaigns", href: "/admin/campaigns", icon: Megaphone, roles: ["superadmin", "admin", "marketing"] },
    { label: "Catalog", href: "/admin/catalog", icon: Package, roles: ["superadmin", "admin", "marketing"] },
    { label: "Leads", href: "/admin/leads", icon: PhoneCall, roles: ["superadmin", "admin", "marketing"], perms: ["leads.view", "leads.manage"] },
    { label: "Testimonials", href: "/admin/testimonials", icon: Quote, roles: ["superadmin", "admin", "marketing"] },
    {
      label: "Users",
      href: "/users",
      icon: Users,
      roles: ["admin", "superadmin"]
    },
    { label: "Organisation", href: "/admin/organisation", icon: Building2, roles: ["admin", "superadmin"] },
    // Admins edit it; staff who handle a stage edit that stage (the page shows what they may change)
    { label: "Project workflow", href: "/workflow", icon: GitBranch, roles: ["admin", "superadmin", "user", "leadership"] },
    // Planner: on by default for staff (menu follows the module: hidden if switched off)
    { label: "Planner", href: "/planner", icon: CalendarCheck },
    { label: "Org chart", href: "/org", icon: Network, roles: ["superadmin", "admin", "marketing", "user", "leadership"] },
    { label: "Notifications", href: "/notifications", icon: Bell },
    {
      label: "Audit Logs",
      href: "/audit-logs",
      icon: ShieldAlert,
      roles: ["superadmin"]
    },
    { label: "Settings", href: "/settings", icon: Settings }
  ];
  // The highlighted item: the longest link that is a prefix of this page
  // ("/platform/structure" beats "/platform"), one pass over the menu
  const activeHref = navItems.reduce<string | null>(
    (best, { href }) => ((pathname === href || pathname.startsWith(`${href}/`)) && href.length > (best?.length ?? -1) ? href : best),
    null
  );

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          "w-64 border-r border-slate-800 bg-slate-900 flex flex-col h-full shrink-0 select-none transition-all duration-200",
          // Mobile: drawer positioning
          "fixed inset-y-0 left-0 z-50 shadow-2xl md:shadow-none",
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          // Desktop: standard flow
          "md:static md:flex"
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <ProductLogo className="h-9 w-9" />
            <div>
              <span className="font-bold text-base text-foreground tracking-tight block truncate max-w-[150px]" title={appName}>
                {appName}
              </span>
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Enterprise Hub</span>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-foreground hover:bg-slate-800 transition"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav Links */}
        <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => user?.role !== "platform_owner" || PLATFORM_OWNER_NAV.has(item.href))
            // Screens of modules the organisation doesn't have
            .filter((item) => user?.role === "platform_owner" || canOpenPage(user, item.href))
            .filter((item) => !item.roles || (user && item.roles.includes(user.role)) || ("perms" in item && can(user, ...((item as { perms?: Permission[] }).perms ?? []))))
            .map((item) => {
              const Icon = item.icon;
              const isActive = item.href === activeHref;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                    isActive
                      ? "bg-violet-600/15 text-violet-400 border border-violet-500/30 font-semibold shadow-sm shadow-violet-500/10"
                      : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
                  )}
                >
                  <Icon className={cn("h-4 w-4", isActive ? "text-violet-400" : "text-slate-400")} />
                  {item.label}
                  {(item.badge ?? 0) > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-violet-600 text-white min-w-[18px] text-center">
                      {(item.badge ?? 0) > 99 ? "99+" : item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
        </div>

        {/* User Info & Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 shrink-0">
          <Link
            href="/settings"
            onClick={() => setMobileSidebarOpen(false)}
            className="flex items-center gap-3 group hover:opacity-90 transition"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user?.name || "Avatar"}
                className="h-9 w-9 rounded-xl object-cover border border-violet-500/40 ring-1 ring-violet-500/30"
              />
            ) : (
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 border border-violet-500/30 flex items-center justify-center font-bold text-xs uppercase text-white shadow-sm">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-200 group-hover:text-violet-300 transition truncate">{user?.name || "User"}</p>
              <p className="text-xs text-slate-400 capitalize truncate">
                {user?.designation || ROLE_LABELS[user?.role ?? ""] || "Staff"} {user?.department ? `· ${user.department}` : ""}
              </p>
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}
