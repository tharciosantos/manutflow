"use client";

import Link from "next/link";
import { useState } from "react";
import {
    equipmentStatusLabels,
    equipmentStatusStyles,
    type EquipmentStatusFilterValue,
} from "@/features/equipments/equipment-status-config";
import type { Equipment } from "@/types/equipment";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { EquipmentPhoto } from "@/components/ui/equipment-photo";
import { RefreshCw, AlertCircle } from "lucide-react";
import { toast } from "sonner";

type EquipmentListProps = {
    equipments: Equipment[];
    totalEquipments: number;
    searchTerm: string;
    selectedStatus: EquipmentStatusFilterValue;
    isLoading: boolean;
    errorMessage: string;
    onRefresh: () => Promise<void>;
    onEditEquipment: (equipment: Equipment) => void;
    page: number;
    totalPages: number;
    limit: number;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
};

export function EquipmentList({
    equipments,
    totalEquipments,
    searchTerm,
    selectedStatus,
    isLoading,
    errorMessage,
    onRefresh,
    onEditEquipment,
    page,
    totalPages,
    limit,
    onPageChange,
    onLimitChange,
}: EquipmentListProps) {

    const [deletingEquipmentId, setDeletingEquipmentId] = useState("");
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
    const [errorMessageModal, setErrorMessageModal] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");

    function openDeleteModal(equipmentId: string) {
        setDeletingEquipmentId(equipmentId);
        setIsDeleteModalOpen(true);
    }

    function closeDeleteModal() {
        setDeletingEquipmentId("");
        setIsDeleteModalOpen(false);
    }

    async function handleDelete() {
        if (isDeleting) return;
        setIsDeleting(true);
        setStatusMessage("");
        try {
            const response = await fetch(`/api/equipments/${deletingEquipmentId}`, {
                method: "DELETE",
            });

            const result = (await response.json()) as { error?: string };

            if (!response.ok) {
                throw new Error(result.error ?? "Erro ao excluir equipamento.");
            }

            closeDeleteModal();
            await onRefresh();
            setStatusMessage("Equipamento excluído com sucesso.");
            toast.success("Equipamento excluído com sucesso.");
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Não foi possível excluir o equipamento.";

            setErrorMessageModal(message);
            setIsErrorModalOpen(true);
            toast.error(message);
            closeDeleteModal();
        } finally {
            setIsDeleting(false);
        }
    }

    if (isLoading) {
        return (
            <div className="mt-5 space-y-3">
                <div className="grid gap-3 md:grid-cols-2">
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="rounded-lg border border-border bg-surface p-3.5"
                        >
                            <div className="space-y-2">
                                <div className="h-4 w-40 animate-pulse rounded bg-surface-subtle" />
                                <div className="h-3 w-28 animate-pulse rounded bg-surface-subtle/70" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-danger/35 bg-danger/12 p-3.5">
                <div className="flex items-center gap-3">
                    <AlertCircle className="h-4 w-4 shrink-0 text-danger-text" />
                    <div>
                        <p className="text-xs sm:text-sm font-medium text-danger-text">{errorMessage}</p>
                        <p className="text-[11px] text-danger-text/80 mt-0.5">
                            Ocorreu uma instabilidade temporária na consulta de equipamentos.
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

    if (equipments.length === 0) {
        const hasEquipments = totalEquipments > 0;
        const hasSearch = searchTerm.trim().length > 0;
        const hasStatusFilter = selectedStatus !== "all";

        return (
            <div className="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface/50 px-6 py-10 text-center">
                <p className="text-sm font-semibold text-foreground">
                    {hasEquipments
                        ? "Nenhum equipamento encontrado"
                        : "Nenhum equipamento cadastrado"}
                </p>

                <p className="mt-1 text-xs text-muted max-w-sm">
                    {hasEquipments
                        ? "Tente ajustar os filtros ou o termo de pesquisa."
                        : "Cadastre seu primeiro equipamento para começar o acompanhamento."}
                </p>

                {hasEquipments && hasSearch && (
                    <p className="mt-2 text-xs text-muted">
                        Busca: &ldquo;{searchTerm.trim()}&rdquo;
                        {hasStatusFilter && ` | Filtro: ${equipmentStatusLabels[selectedStatus]}`}
                    </p>
                )}

                {hasEquipments && hasStatusFilter && !hasSearch && (
                    <p className="mt-2 text-xs text-muted">
                        Filtro ativo: {equipmentStatusLabels[selectedStatus]}
                    </p>
                )}
            </div>
        );
    }

    return (
        <>
        <p className="sr-only" aria-live="polite">{statusMessage}</p>
        <section className="mt-5 space-y-3">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Equipamentos (<span className="font-mono tabular-nums text-foreground">{totalEquipments}</span>)
                </h2>
            </div>

            <div className="hidden lg:block overflow-x-auto rounded-lg border border-border bg-surface">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-border bg-surface-subtle/50 text-[11px] font-semibold uppercase tracking-wider text-muted">
                            <th scope="col" className="px-3.5 py-2.5">Equipamento</th>
                            <th scope="col" className="px-3.5 py-2.5">Patrimônio</th>
                            <th scope="col" className="px-3.5 py-2.5">Localização</th>
                            <th scope="col" className="px-3.5 py-2.5">Status</th>
                            <th scope="col" className="px-3.5 py-2.5 text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-xs">
                        {equipments.map((equipment) => (
                            <tr
                                key={equipment.id}
                                className="transition-colors hover:bg-surface-subtle/40"
                            >
                                <td className="px-3.5 py-2.5">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        {equipment.photo_url && (
                                            <EquipmentPhoto
                                                src={equipment.photo_url}
                                                alt={equipment.name}
                                                className="h-8 w-8 shrink-0 rounded-md border border-border object-cover"
                                            />
                                        )}
                                        <Link
                                            href={`/equipamentos/${equipment.id}`}
                                            className="font-semibold text-foreground hover:underline truncate max-w-[260px]"
                                        >
                                            {equipment.name}
                                        </Link>
                                    </div>
                                </td>
                                <td className="px-3.5 py-2.5 font-mono text-foreground whitespace-nowrap">
                                    {equipment.patrimony_code}
                                </td>
                                <td className="px-3.5 py-2.5 text-muted max-w-[220px] truncate">
                                    {equipment.location}
                                </td>
                                <td className="px-3.5 py-2.5 whitespace-nowrap">
                                    <span
                                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium ${equipmentStatusStyles[equipment.status]}`}
                                    >
                                        {equipmentStatusLabels[equipment.status]}
                                    </span>
                                </td>
                                <td className="px-3.5 py-2.5 whitespace-nowrap text-right">
                                    <div className="inline-flex items-center justify-end gap-2">
                                        <Link
                                            href={`/equipamentos/${equipment.id}`}
                                            className="font-semibold text-foreground hover:underline"
                                        >
                                            Detalhes
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => onEditEquipment(equipment)}
                                            className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-subtle hover:text-foreground transition-colors cursor-pointer"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openDeleteModal(equipment.id)}
                                            disabled={deletingEquipmentId === equipment.id}
                                            className="rounded-md px-2 py-1 text-xs text-danger-text hover:bg-danger/10 transition-colors disabled:opacity-50 cursor-pointer"
                                        >
                                            {deletingEquipmentId === equipment.id ? "Excluindo..." : "Excluir"}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="grid gap-2.5 md:grid-cols-2 lg:hidden">
                {equipments.map((equipment) => (
                    <article
                        key={equipment.id}
                        className="flex flex-col justify-between rounded-lg border border-border bg-surface p-3.5 transition-colors hover:border-border-strong"
                    >
                        <div>
                            {/* Top row: Title + Status Badge */}
                            <div className="flex items-start justify-between gap-3 mb-2">
                                <h3 className="text-sm font-semibold text-foreground">
                                    {equipment.name}
                                </h3>

                                <span
                                    className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${equipmentStatusStyles[equipment.status]}`}
                                >
                                    {equipmentStatusLabels[equipment.status]}
                                </span>
                            </div>

                            {/* Details: Photo + Meta */}
                            <div className="flex items-center gap-3">
                                {equipment.photo_url && (
                                    <EquipmentPhoto
                                        src={equipment.photo_url}
                                        alt={equipment.name}
                                        className="h-10 w-10 shrink-0 rounded-md border border-border object-cover"
                                    />
                                )}

                                <div className="min-w-0 flex-1 space-y-0.5 text-xs text-muted">
                                    <p>
                                        <span>Patrimônio: </span>
                                        <span className="font-mono text-foreground font-medium">{equipment.patrimony_code}</span>
                                    </p>
                                    <p>
                                        <span>Local: </span>
                                        <span className="text-foreground">{equipment.location}</span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Bottom row: Action Buttons */}
                        <div className="mt-3 pt-2 border-t border-border flex items-center justify-between gap-2">
                            <Link
                                href={`/equipamentos/${equipment.id}`}
                                className="text-xs font-semibold text-foreground hover:underline"
                            >
                                Detalhes
                            </Link>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => onEditEquipment(equipment)}
                                    className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-subtle hover:text-foreground transition-colors cursor-pointer"
                                >
                                    Editar
                                </button>

                                <button
                                    type="button"
                                    onClick={() => openDeleteModal(equipment.id)}
                                    disabled={deletingEquipmentId === equipment.id}
                                    className="rounded-md px-2 py-1 text-xs text-danger-text hover:bg-danger/10 transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {deletingEquipmentId === equipment.id ? "Excluindo..." : "Excluir"}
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
          total={totalEquipments}
          limit={limit}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />

        <Modal
            isOpen={isDeleteModalOpen}
            onClose={closeDeleteModal}
            onConfirm={handleDelete}
            title="Excluir equipamento"
            description="Tem certeza que deseja excluir este equipamento? Esta ação não pode ser desfeita."
            confirmLabel="Excluir"
            cancelLabel="Cancelar"
            variant="danger"
            isLoading={isDeleting}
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
