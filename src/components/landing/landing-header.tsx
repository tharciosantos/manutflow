"use client";

import Link from "next/link";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm px-4 py-2 sm:px-6 transition-colors">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
        {/* Logo */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-black tracking-tighter">
              MF
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground group-hover:opacity-80 transition-opacity">
              ManutFlow
            </span>
          </Link>

          <span className="hidden sm:inline-flex items-center rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-muted">
            Demo
          </span>
        </div>

        {/* Ações de Autenticação e Tema */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeSwitcher />

          <Link
            href="/login"
            className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted transition hover:text-foreground hover:bg-surface-subtle"
          >
            Entrar
          </Link>

          <Link
            href="/register"
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90 active:scale-95"
          >
            Criar Conta
          </Link>
        </div>
      </div>
    </header>
  );
}
