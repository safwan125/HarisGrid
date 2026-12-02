"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

export type ToastVariant = "default" | "success" | "error" | "warning";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
}

interface ToastContextType {
  showToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none p-4">
        {toasts.map((toast) => {
          const icons = {
            default: <Info className="w-5 h-5 text-primary" />,
            success: <CheckCircle2 className="w-5 h-5 text-verified" />,
            error: <XCircle className="w-5 h-5 text-rejected" />,
            warning: <AlertTriangle className="w-5 h-5 text-warning" />,
          };

          return (
            <div
              key={toast.id}
              className={cn(
                "pointer-events-auto flex items-start gap-3 p-4 rounded-xl bg-card border border-border shadow-elevated transition-all animate-in slide-in-from-bottom-2",
                toast.variant === "success" && "border-verified-border bg-verified-bg/20",
                toast.variant === "error" && "border-rejected-border bg-rejected-bg/20"
              )}
            >
              <div className="shrink-0 mt-0.5">{icons[toast.variant || "default"]}</div>
              <div className="flex-1 space-y-1">
                <h4 className="font-sans text-xs font-bold text-foreground">{toast.title}</h4>
                {toast.description && (
                  <p className="text-xs text-muted-foreground">{toast.description}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="shrink-0 text-muted-foreground hover:text-foreground p-1 rounded-md"
                aria-label="Dismiss toast"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      showToast: (t: Omit<ToastItem, "id">) => {
        // Fallback for isolated renders
        if (typeof window !== "undefined") {
          console.log(`[Toast ${t.variant || "info"}]: ${t.title}`);
        }
      },
    };
  }
  return context;
}

