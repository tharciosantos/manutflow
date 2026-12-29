'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchWithRetry } from '@/lib/fetch-with-retry';
import { AppShell } from '@/components/layout/app-shell';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import {
    serviceOrderPriorityLabels,
    serviceOrderPriorityStyles,
    serviceOrderStatusLabels,
    serviceOrderStatusStyles,
} from '@/features/service-orders/service-order-config';
import type { ServiceOrder } from '@/types/service-order';
import {
    equipmentStatusLabels,
    equipmentStatusStyles,
} from '@/features/equipments/equipment-status-config';
import { ServiceOrderDeadlineBadge } from '@/features/service-orders/service-order-deadline-badge';
import { formatDateOnlyPtBr } from '@/features/service-orders/service-order-deadline';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

type ServiceOrderDetailsPageProps = {
    params: Promise<{
        id: string;
    }>;
};

type ServiceOrderDetailsResponse = {
    serviceOrder?: ServiceOrder;
    error?: string;
};

function getHistoryDescription(item: ServiceOrder['history'][number]) {
    if (item.previous_status && item.new_status) {
        return `Status alterado de ${serviceOrderStatusLabels[item.previous_status]} para ${serviceOrderStatusLabels[item.new_status]}.`;
    }

    return item.description ?? 'Alteração registrada.';
}

export default function ServiceOrderDetailsPage({
    params,
}: ServiceOrderDetailsPageProps) {
    const [serviceOrderId, setServiceOrderId] = useState('');
    const [serviceOrder, setServiceOrder] = useState<ServiceOrder | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');
    const [dueDateDraft, setDueDateDraft] = useState('');
    const [isUpdatingDeadline, setIsUpdatingDeadline] = useState(false);
    const [deadlineError, setDeadlineError] = useState('');
    const [deadlineSuccess, setDeadlineSuccess] = useState('');

    useEffect(() => {
        let ignore = false;

        async function loadParams() {
            const { id } = await params;

            if (!ignore) {
                setServiceOrderId(id);
            }
        }

        void loadParams();

        return () => {
            ignore = true;
        };
    }, [params]);

    useEffect(() => {
        if (!serviceOrderId) {
            return;
        }

        let ignore = false;

        async function loadServiceOrderDetails() {
            setIsLoading(true);

            try {
                const response = await fetchWithRetry(`/api/service-orders/${serviceOrderId}`);
                const result = (await response.json()) as ServiceOrderDetailsResponse;

                if (!response.ok) {
                    throw new Error(
                        result.error ?? 'Erro ao carregar detalhes da ordem de serviço.',
                    );
                }

                if (ignore) {
                    return;
                }

                const loadedServiceOrder = result.serviceOrder ?? null;
                setServiceOrder(loadedServiceOrder);
                setDueDateDraft(loadedServiceOrder?.due_date ?? '');
                setErrorMessage('');
            } catch (error) {
                if (ignore) {
                    return;
                }

                const message =
                    error instanceof Error
                        ? error.message
                        : 'Erro inesperado ao carregar detalhes da ordem de serviço.';

                setErrorMessage(message);
            } finally {
                if (!ignore) {
                    setIsLoading(false);
                }
            }
        }

        void loadServiceOrderDetails();

        return () => {
            ignore = true;
        };
    }, [serviceOrderId]);

    async function updateDeadline(nextDueDate: string | null) {
        if (!serviceOrderId) return;

        setIsUpdatingDeadline(true);
        setDeadlineError('');
        setDeadlineSuccess('');

        try {
            const updateResponse = await fetch(`/api/service-orders/${serviceOrderId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ due_date: nextDueDate }),
            });
            const updateResult = (await updateResponse.json()) as { error?: string };

            if (!updateResponse.ok) {
                throw new Error(updateResult.error ?? 'Erro ao atualizar o prazo.');
            }

            const detailsResponse = await fetch(`/api/service-orders/${serviceOrderId}`);
            const detailsResult = (await detailsResponse.json()) as ServiceOrderDetailsResponse;

            if (!detailsResponse.ok || !detailsResult.serviceOrder) {
                throw new Error(detailsResult.error ?? 'Erro ao recarregar a ordem de serviço.');
            }

            setServiceOrder(detailsResult.serviceOrder);
            setDueDateDraft(detailsResult.serviceOrder.due_date ?? '');
            const successText = nextDueDate
                ? 'Prazo atualizado com sucesso.'
                : 'Prazo removido com sucesso.';
            setDeadlineSuccess(successText);
            toast.success(successText);
        } catch (error) {
            const errorText =
                error instanceof Error
                    ? error.message
                    : 'Não foi possível atualizar o prazo.';
            setDeadlineError(errorText);
            toast.error(errorText);
        } finally {
            setIsUpdatingDeadline(false);
        }
    }

    return (
        <AppShell>
            <section className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6 space-y-5">
                <Breadcrumbs
                    items={[
                        { label: "Ordens", href: "/ordens" },
                        { label: serviceOrder?.title ?? "Carregando..." },
                    ]}
                />

                {isLoading && (
                    <div className="rounded-lg border border-border bg-surface p-8 animate-pulse text-center">
                        <p className="text-xs text-muted">
                            Carregando detalhes da ordem de serviço...
                        </p>
                    </div>
                )}

                {!isLoading && errorMessage && (
                    <div className="rounded-lg border border-danger/35 bg-danger/12 p-4">
                        <h1 className="text-sm font-semibold text-danger-text">
                            Não foi possível carregar a ordem de serviço
                        </h1>
                        <p className="mt-1 text-xs text-danger-text/80">{errorMessage}</p>
                        <Link href="/ordens" className="mt-3 inline-block text-xs font-semibold text-danger-text underline">
                            Voltar para ordens
                        </Link>
                    </div>
                )}

                {!isLoading && serviceOrder && (
                    <>
                        <div className="rounded-lg border border-border bg-surface p-4 sm:p-5 space-y-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-border pb-4">
                                <div className="min-w-0 space-y-1">
                                    <h1 className="text-lg font-bold text-foreground tracking-tight sm:text-xl">
                                        {serviceOrder.title}
                                    </h1>

                                    {serviceOrder.description && (
                                        <p className="text-xs sm:text-sm text-muted max-w-2xl leading-relaxed">
                                            {serviceOrder.description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 sm:justify-end shrink-0">
                                    <span
                                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${serviceOrderStatusStyles[serviceOrder.status]}`}
                                    >
                                        {serviceOrderStatusLabels[serviceOrder.status]}
                                    </span>

                                    <span
                                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${serviceOrderPriorityStyles[serviceOrder.priority]}`}
                                    >
                                        {serviceOrderPriorityLabels[serviceOrder.priority]}
                                    </span>

                                    <ServiceOrderDeadlineBadge
                                        dueDate={serviceOrder.due_date}
                                        status={serviceOrder.status}
                                    />
                                </div>
                            </div>

                            {/* 4 Métricas Técnicas */}
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                        Status
                                    </p>
                                    <p className="mt-1 text-xs sm:text-sm font-semibold text-foreground">
                                        {serviceOrderStatusLabels[serviceOrder.status]}
                                    </p>
                                </div>

                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                        Prioridade
                                    </p>
                                    <p className="mt-1 text-xs sm:text-sm font-semibold text-foreground">
                                        {serviceOrderPriorityLabels[serviceOrder.priority]}
                                    </p>
                                </div>

                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                        Criada em
                                    </p>
                                    <p className="mt-1 font-mono tabular-nums text-xs sm:text-sm text-foreground">
                                        {new Date(serviceOrder.created_at).toLocaleDateString('pt-BR')}
                                    </p>
                                </div>

                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                        Prazo Limite
                                    </p>
                                    <p className="mt-1 text-xs sm:text-sm font-semibold text-foreground">
                                        {serviceOrder.due_date ? (
                                            <span className="font-mono tabular-nums">
                                                {formatDateOnlyPtBr(serviceOrder.due_date)}
                                            </span>
                                        ) : (
                                            'Não definido'
                                        )}
                                    </p>
                                </div>
                            </div>

                            {/* Ajuste de Prazo */}
                            <form
                                className="border-t border-border pt-4"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    void updateDeadline(dueDateDraft || null);
                                }}
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                    <div className="w-full sm:max-w-xs space-y-1">
                                        <label
                                            htmlFor="service-order-due-date"
                                            className="block text-xs font-medium text-muted"
                                        >
                                            Ajustar prazo de execução
                                        </label>
                                        <input
                                            id="service-order-due-date"
                                            type="date"
                                            value={dueDateDraft}
                                            onChange={(event) => setDueDateDraft(event.target.value)}
                                            disabled={isUpdatingDeadline}
                                            className="w-full rounded-md border border-border bg-background px-3 py-1.5 font-mono text-xs text-foreground outline-none transition focus:border-foreground disabled:opacity-60"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {serviceOrder.due_date && (
                                            <button
                                                type="button"
                                                onClick={() => void updateDeadline(null)}
                                                disabled={isUpdatingDeadline}
                                                className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-subtle disabled:opacity-60 cursor-pointer"
                                            >
                                                Remover prazo
                                            </button>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={isUpdatingDeadline}
                                            className="rounded-md bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
                                        >
                                            {isUpdatingDeadline ? 'Salvando...' : 'Salvar prazo'}
                                        </button>
                                    </div>
                                </div>

                                {deadlineError && (
                                    <p className="mt-2 text-xs text-danger-text">
                                        {deadlineError}
                                    </p>
                                )}

                                {deadlineSuccess && (
                                    <p className="mt-2 text-xs text-success-text">
                                        {deadlineSuccess}
                                    </p>
                                )}
                            </form>
                        </div>

                        {/* Seção do Equipamento Vinculado */}
                        <section className="rounded-lg border border-border bg-surface p-4 sm:p-5 space-y-3">
                            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                                    Equipamento Vinculado
                                </h2>

                                <Link
                                    href={`/equipamentos/${serviceOrder.equipment.id}`}
                                    className="text-xs font-semibold text-foreground hover:underline shrink-0"
                                >
                                    Ver Detalhes do Ativo
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Nome</p>
                                    <p className="font-semibold text-foreground mt-0.5">{serviceOrder.equipment.name}</p>
                                </div>

                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Patrimônio</p>
                                    <p className="font-mono text-foreground mt-0.5">{serviceOrder.equipment.patrimony_code}</p>
                                </div>

                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Localização / Status</p>
                                    <div className="text-foreground mt-1 flex flex-wrap items-center gap-1.5">
                                        <span>{serviceOrder.equipment.location}</span>
                                        <span className="text-border-strong">·</span>
                                        <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${equipmentStatusStyles[serviceOrder.equipment.status]}`}>
                                            {equipmentStatusLabels[serviceOrder.equipment.status]}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Seção do Histórico da Ordem */}
                        <section className="rounded-lg border border-border bg-surface p-4 sm:p-5 space-y-3">
                            <div className="border-b border-border pb-3">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                                    Histórico de Alterações (<span className="font-mono tabular-nums text-foreground">{serviceOrder.history.length}</span>)
                                </h2>
                            </div>

                            {serviceOrder.history.length === 0 ? (
                                <p className="text-xs text-muted py-2">
                                    Nenhuma alteração registrada até o momento.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {serviceOrder.history.map((item) => (
                                        <article
                                            key={item.id}
                                            className="rounded-md border border-border bg-background p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-xs font-medium text-foreground">
                                                    {getHistoryDescription(item)}
                                                </p>
                                                <p className="text-[10px] font-mono tabular-nums text-muted mt-0.5">
                                                    {new Date(item.created_at).toLocaleString('pt-BR')}
                                                </p>
                                            </div>

                                            {item.previous_status && item.new_status && (
                                                <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto shrink-0">
                                                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${serviceOrderStatusStyles[item.previous_status]}`}>
                                                        {serviceOrderStatusLabels[item.previous_status]}
                                                    </span>
                                                    <ArrowRight className="h-3 w-3 text-muted" />
                                                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${serviceOrderStatusStyles[item.new_status]}`}>
                                                        {serviceOrderStatusLabels[item.new_status]}
                                                    </span>
                                                </div>
                                            )}
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </section>
        </AppShell>
    );
}
