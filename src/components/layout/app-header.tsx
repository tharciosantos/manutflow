"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useMemo, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { CommandPalette } from "@/components/ui/command-palette";

export function AppHeader() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email ?? null);
        const name = user.user_metadata?.full_name || user.email?.split("@")[0] || null;
        setUserName(name);
      }
    }
    getUser();
  }, [supabase]);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    setLoading(true);
    setMenuOpen(false);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const navLinks = [
    { href: "/", label: "Dashboard" },
    { href: "/equipamentos", label: "Equipamentos" },
    { href: "/ordens", label: "Ordens de Serviço" },
  ];

  const userInitial = (userName || userEmail || "U").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm transition-colors">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-black tracking-tighter">
              MF
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground group-hover:opacity-80 transition-opacity">
              ManutFlow
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 text-xs md:flex">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                    isActive
                      ? "bg-surface-subtle text-foreground border border-border"
                      : "text-muted hover:text-foreground hover:bg-surface-subtle/60 border border-transparent"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop User Area */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Abrir busca rápida"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted transition-colors hover:border-border-strong hover:text-foreground cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buscar...</span>
            <kbd className="rounded border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[10px] text-muted">
              Ctrl K
            </kbd>
          </button>

          {userEmail && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-surface-subtle text-[11px] font-semibold text-foreground">
                {userInitial}
              </span>
              <span className="max-w-[200px] truncate text-foreground">
                {userName || userEmail}
              </span>
            </div>
          )}

          <div className="h-4 w-px bg-border" />

          {/* Alternador de Tema */}
          <ThemeSwitcher />

          <Link
            href="/perfil"
            className="rounded-md px-2.5 py-1 text-xs font-medium text-muted hover:text-foreground hover:bg-surface-subtle transition-colors"
          >
            Perfil
          </Link>

          <button
            onClick={handleLogout}
            disabled={loading}
            className="rounded-md px-2.5 py-1 text-xs font-medium text-muted hover:text-danger-text hover:bg-danger/10 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Saindo..." : "Sair"}
          </button>
        </div>

        {/* Mobile Menu & Theme Button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-muted hover:text-foreground cursor-pointer"
            aria-label="Abrir busca rápida"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <ThemeSwitcher />

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-muted hover:text-foreground cursor-pointer"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="border-t border-border bg-surface p-3 md:hidden animate-fade-in">
          <nav className="space-y-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={`block rounded-md px-3 py-2 text-xs font-medium transition ${
                    isActive
                      ? "bg-surface-subtle text-foreground font-semibold border border-border"
                      : "text-muted hover:bg-surface-subtle/60 hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <hr className="my-2.5 border-border" />

            <div className="flex items-center justify-between py-1 px-3">
              <span className="text-xs text-muted truncate">
                {userName || userEmail || "Usuário"}
              </span>
              <Link
                href="/perfil"
                onClick={closeMenu}
                className="text-xs font-semibold text-foreground hover:underline"
              >
                Perfil
              </Link>
            </div>

            <button
              onClick={handleLogout}
              disabled={loading}
              className="mt-1.5 w-full text-left rounded-md px-3 py-2 text-xs font-semibold text-danger-text hover:bg-danger/10 transition cursor-pointer"
            >
              {loading ? "Saindo..." : "Sair da conta"}
            </button>
          </nav>
        </div>
      )}

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
}
