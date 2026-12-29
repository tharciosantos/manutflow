'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
    serviceOrderPriorityLabels,
    serviceOrderPriorityStyles,
    serviceOrderStatusLabels,
    serviceOrderStatusStyles,
} from '@/features/service-orders/service-order-config';
import type {
    ServiceOrder,
    ServiceOrderStatus,
} from '@/types/service-order';
import { Modal } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/pagination';
import { ServiceOrderDeadlineBadge } from './service-order-deadline-badge';
import { formatDateOnlyPtBr } from './service-order-deadline';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

type ServiceOrderListProps = {
    orders: ServiceOrder[];
    totalOrders: number;
    searchTerm: string;
    hasActiveFilters: boolean;
    isLoading: boolean;
    errorMessage: string;
    onRefresh: () => Promise<void>;
    page: number;
    totalPages: number;
    limit: number;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
    onCreateOrder: () => void;
};

export function ServiceOrderList({
    orders,
    totalOrders,
    searchTerm,
    hasActiveFilters,
    isLoading,
    errorMessage,
    onRefresh,
    page,
    totalPages,
    limit,
    onPageChange,
    onLimitChange,
    onCreateOrder,
}: ServiceOrderListProps) {
    const [deletingOrderId, setDeletingOrderId] = useState('');
    const [updatingStatusOrderId, setUpdatingStatusOrderId] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
    const [errorMessageModal, setErrorMessageModal] = useState('');

    function openDeleteModal(orderId: string) {
        setDeletingOrderId(orderId);
        setIsDeleteModalOpen(true);
    }

    function closeDeleteModal() {
        setDeletingOrderId('');
        setIsDeleteModalOpen(false);
    }

    async function handleDelete() {
        try {
            const response = await fetch(`/api/service-orders/${deletingOrderId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const result = await response.json().catch(() => ({})) as { error?: string };
                throw new Error(result.error ?? 'Erro ao excluir ordem de serviço.');
            }

            closeDeleteModal();
            await onRefresh();
            toast.success('Ordem de serviço excluída.');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Não foi possível excluir a ordem de serviço.';
            setErrorMessageModal(message);
            setIsErrorModalOpen(true);
            toast.error(message);
            closeDeleteModal();
        }
    }

    async function handleStatusChange(
        orderId: string,
        status: ServiceOrderStatus,
    ) {
        try {
            setUpdatingStatusOrderId(orderId);

            const response = await fetch(`/api/service-orders/${orderId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status }),
            });

            if (!response.ok) {
                const result = await response.json().catch(() => ({})) as { error?: string };
                throw new Error(result.error ?? 'Erro ao atualizar status da ordem de serviço.');
            }

            await onRefresh();
            toast.success(`Status alterado para ${serviceOrderStatusLabels[status]}.`);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Não foi possível atualizar o status da ordem de serviço.';
            setErrorMessageModal(message);
            setIsErrorModalOpen(true);
            toast.error(message);
        } finally {
            setUpdatingStatusOrderId('');
        }
    }

    if (isLoading) {
        return (
            <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="rounded-lg border border-border bg-surface p-3.5"
                    >
                        <div className="space-y-2">
                            <div className="h-4 w-56 animate-pulse rounded bg-surface-subtle" />
                            <div className="h-3 w-40 animate-pulse rounded bg-surface-subtle/70" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-danger/35 bg-danger/12 p-3.5">
                <div className="flex items-center gap-3">
                    <AlertCircle className="h-4 w-4 shrink-0 text-danger-text" />
                    <div>
                        <p className="text-xs sm:text-sm font-medium text-danger-text">
                            {errorMessage}
                        </p>
                        <p className="text-[11px] text-danger-text/80 mt-0.5">
                            Ocorreu uma instabilidade temporária na consulta.
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => void onRefresh()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-danger/35 bg-surface px-3 py-1.5 text-xs font-semibold text-danger-text hover:bg-danger/10 active:scale-95 transition-all cursor-pointer shrink-0"
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Tentar novamente</span>
                </button>
            </div>
        );
    }

    if (orders.length === 0) {
        const hasSearch = searchTerm.trim().length > 0;

        return (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface/50 px-6 py-10 text-center">
                <p className="text-sm font-semibold text-foreground">
                    {hasActiveFilters
                        ? 'Nenhuma ordem encontrada'
                        : 'Nenhuma ordem de serviço cadastrada'}
                </p>

                <p className="mt-1 text-xs text-muted max-w-sm">
                    {hasActiveFilters
                        ? 'Tente alterar os filtros aplicados ou o termo de busca.'
                        : 'Crie sua primeira ordem de serviço para iniciar o controle.'}
                </p>

                {hasActiveFilters && hasSearch && (
                    <p className="mt-2 text-xs text-muted">
                        Busca: &ldquo;{searchTerm.trim()}&rdquo;
                    </p>
                )}

                {!hasActiveFilters && (
                    <button
                        type="button"
                        onClick={onCreateOrder}
                        className="mt-4 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90 cursor-pointer"
                    >
                        Criar Ordem
                    </button>
                )}
            </div>
        );
    }

    return (
        <>
        <section className="space-y-2.5">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Ordens (<span className="font-mono tabular-nums text-foreground">{totalOrders}</span>)
                </h2>
            </div>

            <div className="hidden lg:block overflow-x-auto rounded-lg border border-border bg-surface">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-border bg-surface-subtle/50 text-[11px] font-semibold uppercase tracking-wider text-muted">
                            <th scope="col" className="px-3.5 py-2.5">Ordem</th>
                            <th scope="col" className="px-3.5 py-2.5">Equipamento</th>
                            <th scope="col" className="px-3.5 py-2.5">Status</th>
                            <th scope="col" className="px-3.5 py-2.5">Prioridade</th>
                            <th scope="col" className="px-3.5 py-2.5">Prazo</th>
                            <th scope="col" className="px-3.5 py-2.5 text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-xs">
                        {orders.map((order) => (
                            <tr
                                key={order.id}
                                className="transition-colors hover:bg-surface-subtle/40"
                            >
                                <td className="px-3.5 py-2.5 max-w-[280px]">
                                    <Link
                                        href={`/ordens/${order.id}`}
                                        className="block truncate font-semibold text-foreground hover:underline"
                                    >
                                        {order.title}
                                    </Link>
                                    {order.description && (
                                        <p className="mt-0.5 truncate text-[11px] text-muted">
                                            {order.description}
                                        </p>
                                    )}
                                </td>
                                <td className="px-3.5 py-2.5 max-w-[210px]">
                                    <p className="truncate font-medium text-foreground">
                                        {order.equipment.name}
                                    </p>
                                    <p className="mt-0.5 truncate text-[11px] text-muted">
                                        <span className="font-mono">{order.equipment.patrimony_code}</span> · {order.equipment.location}
                                    </p>
                                </td>
                                <td className="px-3.5 py-2.5 whitespace-nowrap">
                                    <select
                                        value={order.status}
                                        disabled={updatingStatusOrderId === order.id}
                                        onChange={(event) =>
                                            handleStatusChange(
                                                order.id,
                                                event.target.value as ServiceOrderStatus,
                                            )
                                        }
                                        aria-label={`Alterar status da ordem ${order.title}`}
                                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold outline-none transition disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${serviceOrderStatusStyles[order.status]}`}
                                    >
                                        <option value="open" className="bg-surface text-foreground">
                                            {serviceOrderStatusLabels.open}
                                        </option>
                                        <option value="in_progress" className="bg-surface text-foreground">
                                            {serviceOrderStatusLabels.in_progress}
                                        </option>
                                        <option value="closed" className="bg-surface text-foreground">
                                            {serviceOrderStatusLabels.closed}
                                        </option>
                                    </select>
                                </td>
                                <td className="px-3.5 py-2.5 whitespace-nowrap">
                                    <span
                                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium ${serviceOrderPriorityStyles[order.priority]}`}
                                    >
                                        {serviceOrderPriorityLabels[order.priority]}
                                    </span>
                                </td>
                                <td className="px-3.5 py-2.5 whitespace-nowrap">
                                    <div className="flex flex-col items-start gap-0.5">
                                        <ServiceOrderDeadlineBadge
                                            dueDate={order.due_date}
                                            status={order.status}
                                        />
                                        {order.due_date && order.status !== 'closed' && (
                                            <span className="font-mono tabular-nums text-[10px] text-muted">
                                                {formatDateOnlyPtBr(order.due_date)}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-3.5 py-2.5 whitespace-nowrap text-right">
                                    <div className="inline-flex items-center justify-end gap-2.5">
                                        <Link
                                            href={`/ordens/${order.id}`}
                                            className="font-semibold text-foreground hover:underline"
                                        >
                                            Detalhes
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => openDeleteModal(order.id)}
                                            disabled={deletingOrderId === order.id}
                                            className="text-danger-text/85 hover:text-danger-text transition-colors disabled:opacity-50 cursor-pointer"
                                        >
                                            {deletingOrderId === order.id ? 'Excluindo...' : 'Excluir'}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="space-y-2.5 lg:hidden">
                {orders.map((order) => (
                    <article
                        key={order.id}
                        className="rounded-lg border border-border bg-surface p-3.5 transition-colors hover:border-border-strong space-y-2.5"
                    >
                        {/* Linha Superior: Título na esquerda e Status + Prioridade + Prazo agrupados na direita */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <Link
                                href={`/ordens/${order.id}`}
                                className="text-sm font-semibold text-foreground hover:underline transition-colors tracking-tight"
                            >
                                {order.title}
                            </Link>

                            <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto shrink-0">
                                <select
                                    value={order.status}
                                    disabled={updatingStatusOrderId === order.id}
                                    onChange={(event) =>
                                        handleStatusChange(
                                            order.id,
                                            event.target.value as ServiceOrderStatus,
                                        )
                                    }
                                    aria-label={`Alterar status da ordem ${order.title}`}
                                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold outline-none transition disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${serviceOrderStatusStyles[order.status]}`}
                                >
                                    <option value="open" className="bg-surface text-foreground">
                                        {serviceOrderStatusLabels.open}
                                    </option>
                                    <option value="in_progress" className="bg-surface text-foreground">
                                        {serviceOrderStatusLabels.in_progress}
                                    </option>
                                    <option value="closed" className="bg-surface text-foreground">
                                        {serviceOrderStatusLabels.closed}
                                    </option>
                                </select>

                                <span
                                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${serviceOrderPriorityStyles[order.priority]}`}
                                >
                                    {serviceOrderPriorityLabels[order.priority]}
                                </span>

                                <ServiceOrderDeadlineBadge
                                    dueDate={order.due_date}
                                    status={order.status}
                                />
                            </div>
                        </div>

                        {/* Descrição da Ordem */}
                        {order.description && (
                            <p className="text-xs text-muted leading-relaxed">
                                {order.description}
                            </p>
                        )}

                        {/* Rodapé: Ficha do Equipamento Vinculado e Ações */}
                        <div className="pt-2 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted">
                                <span className="font-medium text-foreground">
                                    {order.equipment.name}
                                </span>
                                <span className="font-mono text-[11px] text-muted">
                                    ({order.equipment.patrimony_code})
                                </span>
                                <span className="text-border-strong">·</span>
                                <span>{order.equipment.location}</span>
                                {order.due_date && order.status !== 'closed' && (
                                    <>
                                        <span className="text-border-strong">·</span>
                                        <span className="text-muted">
                                            Prazo:{' '}
                                            <span className="font-mono tabular-nums text-foreground">
                                                {formatDateOnlyPtBr(order.due_date)}
                                            </span>
                                        </span>
                                    </>
                                )}
                            </div>

                            <div className="flex items-center gap-3 self-end sm:self-auto">
                                <Link
                                    href={`/ordens/${order.id}`}
                                    className="font-semibold text-foreground hover:underline"
                                >
                                    Detalhes
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => openDeleteModal(order.id)}
                                    disabled={deletingOrderId === order.id}
                                    className="text-danger-text/85 hover:text-danger-text transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {deletingOrderId === order.id ? 'Excluindo...' : 'Excluir'}
                                </button>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </section>

        <Pagination
          page={page}
          totalPages={totalPages}
          total={totalOrders}
          limit={limit}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />

        <Modal
            isOpen={isDeleteModalOpen}
            onClose={closeDeleteModal}
            onConfirm={handleDelete}
            title="Excluir ordem de serviço"
            description="Tem certeza que deseja excluir esta ordem de serviço? Esta ação não pode ser desfeita."
            confirmLabel="Excluir"
            cancelLabel="Cancelar"
            variant="danger"
        />

        <Modal
            isOpen={isErrorModalOpen}
            onClose={() => setIsErrorModalOpen(false)}
            onConfirm={() => setIsErrorModalOpen(false)}
            title="Erro"
            description={errorMessageModal}
            confirmLabel="Entendi"
            variant="danger"
        />
        </>
    );
}
