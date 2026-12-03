"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { cn } from "@/lib/utils";
import { MapPin, ShieldCheck, HeartHandshake, Sparkles, User, ExternalLink } from "lucide-react";

interface CustomerShellProps {
  children: React.ReactNode;
  activeBookingCount?: number;
}

export function CustomerShell({ children }: CustomerShellProps) {
  const pathname = usePathname();

  const navLinks: { label: string; href: string; isStatic?: boolean }[] = [
    { label: "Welcome", href: "/" },
    { label: "Discover Workers", href: "/customer/home" },
    { label: "Live Tracking", href: "/customer/tracking" },
    { label: "Transparent Payment", href: "/customer/payment" },
    { label: "GeoDispatch Demo", href: "/geo-dispatch-demo.html", isStatic: true },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col antialiased">
      {/* Top Banner: Cooperative Trust Assurance */}
      <div className="bg-primary text-primary-foreground text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
        <HeartHandshake className="w-3.5 h-3.5 text-accent" />
        <span>
          100% Cooperative Owned • All Workers Receive Dignified Living Wages & Welfare Wallets
        </span>
        <Link href="/styleguide" className="underline font-semibold ml-2 text-white/90 hover:text-white">
          Styleguide
        </Link>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border shadow-subtle px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Logo size="md" />

            {/* City Selector Pill */}
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted border border-border/80 text-xs text-foreground font-medium">
              <MapPin className="w-3.5 h-3.5 text-accent" />
              <span>Bengaluru Urban • Indiranagar Hub</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const className = cn(
                "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors",
                isActive
                  ? "bg-primary-light text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              );
              // Static HTML files in /public are not Next.js routes, so use a plain <a>
              if (link.isStatic) {
                return (
                  <a key={link.href} href={link.href} className={className}>
                    {link.label}
                  </a>
                );
              }
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={className}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Shortcuts */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/worker/home"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted transition-colors min-h-[38px]"
            >
              <User className="w-3.5 h-3.5 text-primary" />
              <span className="hidden sm:inline">Worker Portal</span>
            </Link>

            <Link
              href="/society/verification"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary-hover shadow-subtle transition-colors min-h-[38px]"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Society Desk</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 pb-20 md:pb-10">{children}</main>

      {/* Mobile Tab Bar for Customer */}
      <MobileTabBar role="customer" />

      {/* Cooperative Footer */}
      <footer className="border-t border-border bg-card py-8 px-4 sm:px-8 text-xs text-muted-foreground hidden md:block">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo size="sm" variant="icon" />
            <span>SAMARTH Sahakari • Governed by Federation of Labour Cooperatives</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <Link href="/worker/home" className="hover:text-primary">Worker Home</Link>
            <Link href="/worker/passport" className="hover:text-primary">Skill Passport</Link>
            <Link href="/society/verification" className="hover:text-primary">Society Audit</Link>
            <Link href="/society/allocation" className="hover:text-primary">Job Dispatch</Link>
            <Link href="/federation" className="hover:text-primary">Federation Overview</Link>
            <Link href="/enterprise" className="hover:text-primary">Enterprise Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

