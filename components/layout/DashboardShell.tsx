"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import {
  ShieldCheck,
  Compass,
  BarChart3,
  Building2,
  Menu,
  X,
  Bell,
  Search,
  ExternalLink,
  ChevronDown,
  Layers,
  Sparkles,
} from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
  activeSociety?: string;
  portalRole?: "society" | "federation" | "enterprise";
}

export function DashboardShell({
  children,
  activeSociety = "Bengaluru Shramik Sahakari Sangha",
  portalRole = "society",
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const navigationItems = [
    {
      group: "Society Operations",
      links: [
        {
          label: "Worker Verification Queue",
          href: "/society/verification",
          icon: ShieldCheck,
          badge: "14 Pending",
        },
        {
          label: "Local Job Allocation",
          href: "/society/allocation",
          icon: Compass,
          badge: "3 Open",
        },
      ],
    },
    {
      group: "Governance & Federation",
      links: [
        {
          label: "Federation Intelligence",
          href: "/federation",
          icon: BarChart3,
          badge: "Network",
        },
      ],
    },
    {
      group: "Enterprise & Institutional",
      links: [
        {
          label: "Enterprise Accounts & SLAs",
          href: "/enterprise",
          icon: Building2,
          badge: "8 Sites",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col antialiased">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border shadow-subtle px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Mobile Drawer Toggle */}
            <button
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              className="lg:hidden p-2 rounded-xl border border-border hover:bg-muted text-foreground transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Toggle navigation drawer"
            >
              {mobileDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Logo size="md" />

            {/* Active Society Indicator */}
            <div className="hidden md:flex items-center gap-2 pl-4 border-l border-border/80">
              <span className="w-2 h-2 rounded-full bg-verified" />
              <div className="text-xs">
                <span className="font-bold text-foreground block">{activeSociety}</span>
                <span className="text-[10px] text-muted-foreground">District Hub • KAR/BNG/4891</span>
              </div>
            </div>
          </div>

          {/* Quick Shortcuts & Role Pill */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/customer/home"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted transition-colors flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                Customer Discovery <ExternalLink className="w-3 h-3" />
              </Link>
              <Link
                href="/worker/home"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted transition-colors flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                Worker Portal <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="h-6 w-px bg-border hidden sm:block" />

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary-light text-primary flex items-center justify-center font-bold text-xs">
                SS
              </div>
              <div className="hidden md:block text-left text-xs leading-tight">
                <span className="font-bold text-foreground block">Smt. Jayamma N.</span>
                <span className="text-[10px] text-muted-foreground">Coop Secretariat</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body with Sidebar + Content */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Desktop Sidebar (Fixed left, responsive) */}
        <aside className="hidden lg:block w-72 shrink-0 border-r border-border bg-card/60 p-5 space-y-6">
          <div className="space-y-6">
            {navigationItems.map((group) => (
              <div key={group.group} className="space-y-1.5">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2.5">
                  {group.group}
                </h4>
                <div className="space-y-1">
                  {group.links.map((link) => {
                    const isActive = pathname === link.href;
                    const Icon = link.icon;

                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          "flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all group min-h-[44px]",
                          isActive
                            ? "bg-primary text-primary-foreground shadow-subtle"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className={cn(
                              "w-4 h-4 transition-colors",
                              isActive ? "text-primary-foreground" : "text-primary group-hover:text-foreground"
                            )}
                          />
                          <span>{link.label}</span>
                        </div>
                        {link.badge && (
                          <span
                            className={cn(
                              "text-[10px] font-bold px-2 py-0.5 rounded-full",
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-muted text-muted-foreground group-hover:bg-primary-light group-hover:text-primary"
                            )}
                          >
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar Cooperative Trust Box */}
          <div className="p-4 rounded-xl bg-primary-light/60 border border-primary/20 space-y-2 mt-8">
            <div className="flex items-center gap-2 text-primary font-bold text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Decentralized Federation</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Operating on open cooperative standards. Verification statuses and match algorithms are transparently auditable.
            </p>
          </div>
        </aside>

        {/* Mobile Slide-Out Drawer */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-foreground/40 backdrop-blur-xs"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 left-0 w-72 bg-card p-6 shadow-elevated border-r border-border space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <Logo size="sm" />
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
                  aria-label="Close navigation drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                {navigationItems.map((group) => (
                  <div key={group.group} className="space-y-1.5">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2">
                      {group.group}
                    </h4>
                    <div className="space-y-1">
                      {group.links.map((link) => {
                        const isActive = pathname === link.href;
                        const Icon = link.icon;

                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setMobileDrawerOpen(false)}
                            className={cn(
                              "flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors min-h-[44px]",
                              isActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            )}
                          >
                            <div className="flex items-center gap-2.5">
                              <Icon className="w-4 h-4" />
                              <span>{link.label}</span>
                            </div>
                            {link.badge && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted">
                                {link.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="pt-4 border-t border-border space-y-2 text-xs">
                  <Link
                    href="/"
                    className="block py-2 text-muted-foreground hover:text-foreground"
                  >
                    ← Customer Landing
                  </Link>
                  <Link
                    href="/worker/home"
                    className="block py-2 text-muted-foreground hover:text-foreground"
                  >
                    ← Worker Home App
                  </Link>
                  <Link
                    href="/styleguide"
                    className="block py-2 text-accent font-semibold"
                  >
                    ★ Styleguide & Design System
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}

