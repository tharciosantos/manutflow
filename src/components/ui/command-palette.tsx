"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Command } from "cmdk";
import {
  AlertCircle,
  ClipboardList,
  LayoutDashboard,
  Loader2,
  Moon,
  Search,
  Sun,
  User,
  Wrench,
} from "lucide-react";
import { fetchWithRetry } from "@/lib/fetch-with-retry";
import {
  serviceOrderStatusLabels,
  serviceOrderStatusStyles,
} from "@/features/service-orders/service-order-config";
import type { Equipment } from "@/types/equipment";
import type { ServiceOrder } from "@/types/service-order";

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type NavCommand = {
  id: string;
  label: string;
  keywords: string;
  href: string;
  icon: "dashboard" | "equipments" | "orders" | "overdue" | "profile";
};

const navCommands: NavCommand[] = [
  {
    id: "nav-dashboard",
    label: "Dashboard",
    keywords: "inicio painel indicadores sla resumo",
    href: "/",
    icon: "dashboard",
  },
  {
    id: "nav-equipments",
    label: "Equipamentos",
    keywords: "ativos maquinas patrimonio cadastro",
    href: "/equipamentos",
    icon: "equipments",
  },
  {
    id: "nav-orders",
    label: "Ordens de Serviço",
    keywords: "os manutencao corretiva preventiva",
    href: "/ordens",
    icon: "orders",
  },
  {
    id: "nav-overdue",
    label: "Ordens atrasadas",
    keywords: "sla expirado urgente atraso prazo",
    href: "/ordens?deadline=overdue",
    icon: "overdue",
  },
  {
    id: "nav-profile",
    label: "Meu Perfil",
    keywords: "conta usuario cargo telefone",
    href: "/perfil",
    icon: "profile",
  },
];

function NavIcon({ icon }: { icon: NavCommand["icon"] }) {
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />;
    case "equipments":
      return <Wrench className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />;
    case "orders":
      return <ClipboardList className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />;
    case "overdue":
      return <AlertCircle className="h-4 w-4 text-danger-text shrink-0" aria-hidden="true" />;
    case "profile":
      return <User className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />;
  }
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        onOpenChange(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;

    const term = query.trim();
    if (term.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setIsSearching(true);
      const params = new URLSearchParams({ q: term, limit: "5" });

      Promise.all([
        fetchWithRetry(`/api/equipments?${params.toString()}`, {
          signal: controller.signal,
        })
          .then((res) => (res.ok ? res.json() : { equipments: [] }))
          .catch(() => ({ equipments: [] })),
        fetchWithRetry(`/api/service-orders?${params.toString()}`, {
          signal: controller.signal,
        })
          .then((res) => (res.ok ? res.json() : { serviceOrders: [] }))
          .catch(() => ({ serviceOrders: [] })),
      ])
        .then(([eqData, osData]) => {
          if (controller.signal.aborted) return;
          setEquipments(
            Array.isArray(eqData?.equipments) ? eqData.equipments : [],
          );
          setOrders(
            Array.isArray(osData?.serviceOrders) ? osData.serviceOrders : [],
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsSearching(false);
        });
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const normalizedQuery = query.trim().toLowerCase();
  const hasSearchTerm = normalizedQuery.length >= 2;
  const visibleEquipments = hasSearchTerm ? equipments : [];
  const visibleOrders = hasSearchTerm ? orders : [];

  const filteredNav = useMemo(() => {
    if (!normalizedQuery) return navCommands;
    return navCommands.filter(
      (item) =>
        item.label.toLowerCase().includes(normalizedQuery) ||
        item.keywords.includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const showThemeAction =
    !normalizedQuery ||
    "alternar tema escuro claro dark light".includes(normalizedQuery);

  function closeAndReset() {
    onOpenChange(false);
    setQuery("");
  }

  function handleNavigate(href: string) {
    closeAndReset();
    router.push(href);
  }

  function handleToggleTheme() {
    setTheme(isDark ? "light" : "dark");
    closeAndReset();
  }

  if (!open) return null;

  const hasAnyResult =
    filteredNav.length > 0 ||
    showThemeAction ||
    visibleEquipments.length > 0 ||
    visibleOrders.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-16 sm:pt-24 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeAndReset();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Busca rápida e navegação"
        className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface text-foreground shadow-2xl"
      >
        <Command shouldFilter={false} className="flex flex-col">
          <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Buscar equipamento, patrimônio, OS ou página..."
              className="w-full bg-transparent text-xs sm:text-sm text-foreground outline-none placeholder:text-muted"
            />
            {isSearching && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted" aria-hidden="true" />
            )}
            <kbd className="hidden sm:inline-block rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-muted">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-1.5">
            {!hasAnyResult && !isSearching && (
              <div className="px-3 py-6 text-center text-xs text-muted">
                Nenhum resultado encontrado.
              </div>
            )}

            {visibleEquipments.length > 0 && (
              <Command.Group
                heading="Equipamentos"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted"
              >
                {visibleEquipments.map((eq) => (
                  <Command.Item
                    key={eq.id}
                    value={`eq-${eq.id}`}
                    onSelect={() => handleNavigate(`/equipamentos/${eq.id}`)}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs text-foreground outline-none data-[selected=true]:bg-surface-subtle"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Wrench className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                      <span className="truncate font-medium">{eq.name}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-muted">
                      {eq.patrimony_code}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {visibleOrders.length > 0 && (
              <Command.Group
                heading="Ordens de Serviço"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted"
              >
                {visibleOrders.map((order) => (
                  <Command.Item
                    key={order.id}
                    value={`os-${order.id}`}
                    onSelect={() => handleNavigate(`/ordens/${order.id}`)}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs text-foreground outline-none data-[selected=true]:bg-surface-subtle"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ClipboardList className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                      <span className="truncate font-medium">{order.title}</span>
                    </div>
                    <span
                      className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${serviceOrderStatusStyles[order.status]}`}
                    >
                      {serviceOrderStatusLabels[order.status]}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {filteredNav.length > 0 && (
              <Command.Group
                heading="Navegação"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted"
              >
                {filteredNav.map((item) => (
                  <Command.Item
                    key={item.id}
                    value={item.id}
                    onSelect={() => handleNavigate(item.href)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-foreground outline-none data-[selected=true]:bg-surface-subtle"
                  >
                    <NavIcon icon={item.icon} />
                    <span>{item.label}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {showThemeAction && (
              <Command.Group
                heading="Ações"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted"
              >
                <Command.Item
                  value="action-toggle-theme"
                  onSelect={handleToggleTheme}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-foreground outline-none data-[selected=true]:bg-surface-subtle"
                >
                  {isDark ? (
                    <Sun className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {isDark ? "Alternar para modo claro" : "Alternar para modo escuro"}
                  </span>
                </Command.Item>
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
