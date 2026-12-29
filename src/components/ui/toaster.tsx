"use client";

import { useTheme } from "next-themes";
import { Toaster as SonnerToaster } from "sonner";

export function AppToaster() {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "light" ? "light" : "dark";

  return (
    <SonnerToaster
      theme={theme}
      position="bottom-right"
      closeButton
      toastOptions={{
        style: {
          background: "var(--surface)",
          border: "1px solid var(--border)",
          color: "var(--foreground)",
        },
        classNames: {
          toast: "rounded-lg font-sans text-xs sm:text-sm shadow-lg",
          title: "font-medium text-foreground",
          description: "text-xs text-muted",
          closeButton:
            "!border-border !bg-surface !text-muted hover:!bg-surface-subtle hover:!text-foreground",
          success: "[&_[data-icon]]:text-success-text",
          error: "[&_[data-icon]]:text-danger-text",
          warning: "[&_[data-icon]]:text-warning-text",
        },
      }}
    />
  );
}
