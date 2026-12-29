'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StatusCard } from '@/components/ui/status-card';
import { ServiceOrderDeadlineBadge } from '@/features/service-orders/service-order-deadline-badge';
import { serviceOrderPriorityLabels } from '@/features/service-orders/service-order-config';
import type {
    ServiceOrderPriority,
    ServiceOrderStatus,
} from '@/types/service-order';
import dynamic from 'next/dynamic';
import { ArrowUpRight, RefreshCw, AlertCircle } from 'lucide-react';
import { fetchWithRetry } from '@/lib/fetch-with-retry';

// AUD-08: o Recharts só é baixado por quem vê o gráfico (usuário autenticado),
// não por todo visitante da landing. O `ssr: false` é seguro aqui: o dashboard
// só renderiza depois do login, já no client.
const DashboardMonthlyChart = dynamic(() => import('./dashboard-monthly-chart'), {
    ssr: false,
    loading: () => (
        <div className="h-full flex items-center justify-center text-xs text-muted">
            Carregando gráfico...
        </div>
    ),
});

type RecentOrder = {
    id: string;
    title: string;
    status: string;
    priority: string;
    created_at: string;
    equipment: { name: string } | { name: string }[];
};

type RecentEquipment = {
    id: string;
    name: string;
    patrimony_code: string;
    status: string;
    created_at: string;
};

type MonthlyData = {
    month: string;
    count: number;
};

type UrgentOrder = {
    id: string;
    title: string;
    status: ServiceOrderStatus;
    priority: ServiceOrderPriority;
    due_date: string;
    equipment: { name: string } | { name: string }[];
};

type DashboardSummary = {
    totalEquipments: number;
    totalServiceOrders: number;
    openServiceOrders: number;
    inProgressServiceOrders: number;
    closedServiceOrders: number;
    lowPriorityServiceOrders: number;
    mediumPriorityServiceOrders: number;
    highPriorityServiceOrders: number;
    criticalPriorityServiceOrders: number;
    overdueServiceOrders: number;
    dueTodayServiceOrders: number;
    dueNextSevenDaysServiceOrders: number;
    completionRate: number;
    recentOrders: RecentOrder[];
    recentEquipments: RecentEquipment[];
    urgentOrders: UrgentOrder[];
    ordersByMonth: MonthlyData[];
};

async function fetchDashboardSummary(): Promise<DashboardSummary> {
    const response = await fetchWithRetry('/api/dashboard-summary');

    if (!response.ok) {
        throw new Error('Erro ao carregar resumo do dashboard.');
    }

    return response.json();
}

const priorityConfig: Record<
    ServiceOrderPriority,
    { label: string; color: string; barClassName: string }
> = {
    low: {
        label: 'Baixa',
        color: 'text-muted',
        barClassName: 'bg-muted',
    },
    medium: {
        label: 'Média',
        color: 'text-warning-text',
        barClassName: 'border border-warning bg-transparent',
    },
    high: {
        label: 'Alta',
        color: 'text-warning-text',
        barClassName: 'bg-warning',
    },
    critical: {
        label: 'Crítica',
        color: 'text-danger-text',
        barClassName: 'bg-danger',
    },
};

function formatDate(dateStr: string) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function DashboardOverview() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await fetchDashboardSummary();
      setSummary(data);
      setErrorMessage('');
    } catch {
      setErrorMessage('Não foi possível carregar os indicadores.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    async function loadDashboardSummary() {
      try {
        const data = await fetchDashboardSummary();

        if (ignore) {
          return;
        }

        setSummary(data);
        setErrorMessage('');
      } catch {
        if (!ignore) {
          setErrorMessage('Não foi possível carregar os indicadores.');
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboardSummary();

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        void loadDashboardSummary();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      ignore = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

    if (isLoading) {
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse rounded-lg border border-border bg-surface p-4">
                            <div className="h-3 w-20 rounded bg-surface-subtle" />
                            <div className="mt-3 h-7 w-14 rounded bg-surface-subtle" />
                            <div className="mt-2 h-3 w-28 rounded bg-surface-subtle/70" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-danger/35 bg-danger/12 p-4">
                <div className="flex items-center gap-3">
                    <AlertCircle className="h-4 w-4 shrink-0 text-danger-text" />
                    <div>
                        <p className="text-xs sm:text-sm font-medium text-danger-text">{errorMessage}</p>
                        <p className="text-[11px] text-danger-text/80 mt-0.5">
                            Ocorreu uma instabilidade temporária na consulta dos indicadores.
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => void loadData()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-danger/35 bg-surface px-3 py-1.5 text-xs font-semibold text-danger-text hover:bg-danger/10 active:scale-95 transition-all cursor-pointer shrink-0"
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Tentar novamente</span>
                </button>
            </div>
        );
    }

    const s = summary!;

    return (
        <div className="space-y-4">
            {/* 1. Ação imediata: Prazos das Ordens */}
            <section className="space-y-2">
                <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Prazos das ordens</h2>
                    <Link
                        href="/ordens"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-foreground hover:underline"
                    >
                        <span>Ver todas</span>
                        <ArrowUpRight className="h-3 w-3" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <Link
                        href="/ordens?deadline=overdue"
                        className="rounded-lg border border-border bg-surface p-3 transition-colors hover:border-danger/50"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-danger-text">Atrasadas</span>
                            <span className="text-[10px] text-muted">SLA expirado</span>
                        </div>
                        <strong className={`mt-1 block font-mono text-lg sm:text-xl font-bold tabular-nums ${s.overdueServiceOrders > 0 ? 'text-danger-text' : 'text-muted'}`}>
                            {s.overdueServiceOrders}
                        </strong>
                    </Link>

                    <Link
                        href="/ordens?deadline=today"
                        className="rounded-lg border border-border bg-surface p-3 transition-colors hover:border-warning/50"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-warning-text">Vencem hoje</span>
                            <span className="text-[10px] text-muted">Ação imediata</span>
                        </div>
                        <strong className={`mt-1 block font-mono text-lg sm:text-xl font-bold tabular-nums ${s.dueTodayServiceOrders > 0 ? 'text-warning-text' : 'text-muted'}`}>
                            {s.dueTodayServiceOrders}
                        </strong>
                    </Link>

                    <Link
                        href="/ordens?deadline=next_7_days"
                        className="rounded-lg border border-border bg-surface p-3 transition-colors hover:border-border-strong"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground">Próximos 7 dias</span>
                            <span className="text-[10px] text-muted">Programadas</span>
                        </div>
                        <strong className={`mt-1 block font-mono text-lg sm:text-xl font-bold tabular-nums ${s.dueNextSevenDaysServiceOrders > 0 ? 'text-foreground' : 'text-muted'}`}>
                            {s.dueNextSevenDaysServiceOrders}
                        </strong>
                    </Link>
                </div>
            </section>

            {/* 2. Fila de Ação: Ordens Urgentes + Distribuição por Prioridade */}
            <div className="grid gap-3.5 lg:grid-cols-3">
                <section className="min-w-0 rounded-lg border border-border bg-surface p-3.5 sm:p-4 space-y-2.5 lg:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Ordens com prazo mais urgente</h3>
                        <Link
                            href="/ordens?sort=due_asc"
                            className="text-[11px] font-semibold text-foreground hover:underline shrink-0"
                        >
                            Ver por prazo
                        </Link>
                    </div>

                    <div className="space-y-2">
                        {s.urgentOrders.length === 0 ? (
                            <p className="text-xs text-muted py-2">Nenhum prazo urgente no momento.</p>
                        ) : (
                            s.urgentOrders.slice(0, 3).map((order) => {
                                const equipmentName = Array.isArray(order.equipment)
                                    ? order.equipment[0]?.name
                                    : order.equipment?.name;

                                return (
                                    <Link
                                        key={order.id}
                                        href={`/ordens/${order.id}`}
                                        className="flex flex-col gap-2 rounded-md border border-border bg-background p-2.5 transition-colors hover:border-border-strong hover:bg-surface-subtle sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold text-foreground">
                                                {order.title}
                                            </p>
                                            <p className="mt-0.5 truncate text-[11px] text-muted">
                                                {`${equipmentName ?? 'Equipamento não informado'} · ${serviceOrderPriorityLabels[order.priority]}`}
                                            </p>
                                        </div>

                                        <div className="self-start sm:self-auto shrink-0">
                                            <ServiceOrderDeadlineBadge
                                                dueDate={order.due_date}
                                                status={order.status}
                                            />
                                        </div>
                                    </Link>
                                );
                            })
                        )}
                    </div>
                </section>

                {/* Prioridades */}
                <section className="min-w-0 rounded-lg border border-border bg-surface p-3.5 sm:p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">Por Prioridade</h3>

                    <div className="space-y-2.5">
                        {(['critical', 'high', 'medium', 'low'] as const).map((priorityKey) => {
                            const config = priorityConfig[priorityKey];
                            const count =
                                priorityKey === 'critical'
                                    ? s.criticalPriorityServiceOrders
                                    : priorityKey === 'high'
                                        ? s.highPriorityServiceOrders
                                        : priorityKey === 'medium'
                                            ? s.mediumPriorityServiceOrders
                                            : s.lowPriorityServiceOrders;

                            const percent = s.totalServiceOrders > 0
                                ? Math.round((count / s.totalServiceOrders) * 100)
                                : 0;

                            return (
                                <div key={priorityKey} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className={`font-semibold ${config.color}`}>{config.label}</span>
                                        <span className="font-mono tabular-nums text-foreground text-[11px]">
                                            {count} <span className="text-muted">({percent}%)</span>
                                        </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                                        {percent > 0 && (
                                            <div
                                                className={`h-full rounded-full transition-all duration-300 ${config.barClassName}`}
                                                style={{ width: `${percent}%` }}
                                            />
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            {/* 3. Totais Operacionais */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <StatusCard
                    title="Equipamentos"
                    value={String(s.totalEquipments)}
                    description="Ativos cadastrados"
                    valueClassName="text-foreground"
                />

                <StatusCard
                    title="Abertas"
                    value={String(s.openServiceOrders)}
                    description="Aguardando atendimento"
                    trend={s.criticalPriorityServiceOrders > 0 ? `${s.criticalPriorityServiceOrders} críticas` : ''}
                    trendUp={false}
                    valueClassName="text-warning-text"
                />

                <StatusCard
                    title="Concluídas"
                    value={String(s.closedServiceOrders)}
                    description={`${s.completionRate}% taxa de resolução`}
                    trend={s.totalServiceOrders > 0 ? `${s.totalServiceOrders} total` : ''}
                    trendUp
                    valueClassName="text-success-text"
                />
            </div>

            {/* 4. Histórico: Gráfico Semestral + Últimas Atividades */}
            <div className="grid gap-3.5 lg:grid-cols-3">
                <section className="min-w-0 rounded-lg border border-border bg-surface p-3.5 sm:p-4 lg:col-span-2">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Ordens nos últimos 6 meses</h3>
                        <span className="text-[10px] text-muted">Histórico</span>
                    </div>

                    <div className="h-36 sm:h-40">
                        {s.ordersByMonth.some((m) => m.count > 0) ? (
                            <DashboardMonthlyChart data={s.ordersByMonth} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-xs text-muted">
                                Nenhuma ordem registrada no período.
                            </div>
                        )}
                    </div>
                </section>

                <section className="min-w-0 rounded-lg border border-border bg-surface p-3.5 sm:p-4">
                    <div className="flex items-center justify-between mb-2.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Últimas Atividades</h3>
                        <span className="text-[10px] text-muted">Recentes</span>
                    </div>

                    <div className="space-y-2">
                        {s.recentOrders.length === 0 ? (
                            <p className="text-xs text-muted py-1">Nenhuma atividade recente.</p>
                        ) : (
                            s.recentOrders.slice(0, 3).map((order) => {
                                const equipmentName = Array.isArray(order.equipment)
                                    ? order.equipment[0]?.name
                                    : order.equipment?.name;

                                return (
                                    <div key={order.id} className="flex items-start justify-between gap-2 border-b border-border pb-2 last:border-0 last:pb-0">
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-medium text-foreground">
                                                {order.title}
                                            </p>
                                            <p className="truncate text-[10px] text-muted">
                                                {equipmentName ?? 'Equipamento'}
                                            </p>
                                        </div>
                                        <span className="font-mono tabular-nums text-[10px] text-muted shrink-0">
                                            {formatDate(order.created_at)}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}