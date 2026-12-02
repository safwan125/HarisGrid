"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, Compass, Clock, Award, UserCheck, Shield } from "lucide-react";

interface TabItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CUSTOMER_TABS: TabItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Discover", href: "/customer/home", icon: Compass },
  { label: "Tracking", href: "/customer/tracking", icon: Clock },
  { label: "Payment", href: "/customer/payment", icon: Shield },
];

const WORKER_TABS: TabItem[] = [
  { label: "Dashboard", href: "/worker/home", icon: Home },
  { label: "Passport", href: "/worker/passport", icon: Award },
  { label: "Society Desk", href: "/society/verification", icon: UserCheck },
];

export function MobileTabBar({ role = "customer" }: { role?: "customer" | "worker" }) {
  const pathname = usePathname();
  const tabs = role === "worker" ? WORKER_TABS : CUSTOMER_TABS;

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border shadow-elevated safe-bottom select-none"
      aria-label="Mobile Navigation"
    >
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full min-h-[44px] min-w-[44px] py-1 transition-colors relative",
                isActive
                  ? "text-primary font-bold"
                  : "text-muted-foreground hover:text-foreground font-medium"
              )}
            >
              <Icon className={cn("w-5 h-5 transition-transform", isActive && "scale-110 text-primary")} />
              <span className="text-[10px] mt-1 tracking-tight leading-none">{tab.label}</span>
              {isActive && (
                <span className="absolute top-1 w-1.5 h-1.5 rounded-full bg-accent" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

