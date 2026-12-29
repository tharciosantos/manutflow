"use client";

import { useEffect, useState } from "react";
import { fetchWithRetry } from "@/lib/fetch-with-retry";
import Link from "next/link";

import { AppShell } from "@/components/layout/app-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EquipmentPhoto } from "@/components/ui/equipment-photo";
import {
    equipmentStatusLabels,
    equipmentStatusStyles,
} from "@/features/equipments/equipment-status-config";
import {
    serviceOrderStatusLabels,
    serviceOrderStatusStyles,
    serviceOrderPriorityLabels,
    serviceOrderPriorityStyles,
} from "@/features/service-orders/service-order-config";
import type { EquipmentDetails } from "@/types/equipment-details";

type EquipmentDetailsPageProps = {
    params: Promise<{
        id: string;
    }>;
};

export default function EquipmentDetailsPage({
    params,
}: EquipmentDetailsPageProps) {
    const [equipmentId, setEquipmentId] = useState("");
    const [details, setDetails] = useState<EquipmentDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        let ignore = false;

        async function loadParams() {
            const { id } = await params;

            if (!ignore) {
                setEquipmentId(id);
            }
        }

        void loadParams();

        return () => {
            ignore = true;
        };
    }, [params]);

    useEffect(() => {
        if (!equipmentId) {
            return;
        }

        let ignore = false;

        async function loadEquipmentDetails() {
            setIsLoading(true);

            try {
                const response = await fetchWithRetry(`/api/equipments/${equipmentId}`);
                const result = (await response.json()) as EquipmentDetails & {
                    error?: string;
                };

                if (!response.ok) {
                    throw new Error(
                        result.error ?? "Erro ao carregar detalhes do equipamento.",
                    );
                }

                if (ignore) {
                    return;
                }

                setDetails(result);
                setErrorMessage("");
            } catch (error) {
                if (ignore) {
                    return;
                }

                const message =
                    error instanceof Error
                        ? error.message
                        : "Erro inesperado ao carregar detalhes do equipamento.";

                setErrorMessage(message);
            } finally {
                if (!ignore) {
                    setIsLoading(false);
                }
            }
        }

        void loadEquipmentDetails();

        return () => {
            ignore = true;
        };
    }, [equipmentId]);

    return (
        <AppShell>
            <section className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6 space-y-5">
                <Breadcrumbs
                    items={[
                        { label: "Equipamentos", href: "/equipamentos" },
                        { label: details?.equipment.name ?? "Carregando..." },
                    ]}
                />

                {isLoading && (
                    <div aria-label="Carregando detalhes do equipamento" className="animate-pulse rounded-lg border border-border bg-surface p-8 text-center">
                        <p className="text-xs text-muted">Carregando dados do equipamento...</p>
                    </div>
                )}

                {!isLoading && errorMessage && (
                    <div className="rounded-lg border border-danger/35 bg-danger/12 p-4">
                        <h1 className="text-sm font-semibold text-danger-text">
                            Não foi possível carregar o equipamento
                        </h1>
                        <p className="mt-1 text-xs text-danger-text/80">{errorMessage}</p>
                        <Link href="/equipamentos" className="mt-3 inline-block text-xs font-semibold text-danger-text underline">
                            Voltar para equipamentos
                        </Link>
                    </div>
                )}

                {!isLoading && details && (
                    <>
                        <div className="rounded-lg border border-border bg-surface p-4 sm:p-5 space-y-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-border pb-4">
                                <div className="flex items-start gap-3.5 min-w-0">
                                    {details.equipment.photo_url && (
                                        <EquipmentPhoto
                                            src={details.equipment.photo_url}
                                            alt={details.equipment.name}
                                            className="h-14 w-14 shrink-0 rounded-md border border-border object-cover"
                                        />
                                    )}

                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <span className="font-mono text-xs font-semibold text-foreground">
                                                {details.equipment.patrimony_code}
                                            </span>
                                            <span className="text-border-strong">·</span>
                                            <span className="text-xs text-muted">
                                                {details.equipment.location}
                                            </span>
                                        </div>

                                        <h1 className="text-lg font-bold text-foreground tracking-tight sm:text-xl">
                                            {details.equipment.name}
                                        </h1>
                                    </div>
                                </div>

                                <span
                                    className={`self-start sm:self-auto shrink-0 rounded-md border px-2.5 py-0.5 text-xs font-medium ${equipmentStatusStyles[details.equipment.status]}`}
                                >
                                    {equipmentStatusLabels[details.equipment.status]}
                                </span>
                            </div>

                            {/* 4 Métricas Técnicas */}
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                        Patrimônio
                                    </p>
                                    <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-foreground truncate">
                                        {details.equipment.patrimony_code}
                                    </p>
                                </div>

                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                        Localização
                                    </p>
                                    <p className="mt-1 text-xs sm:text-sm font-medium text-foreground truncate">
                                        {details.equipment.location}
                                    </p>
                                </div>

                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                        Cadastro
                                    </p>
                                    <p className="mt-1 font-mono tabular-nums text-xs sm:text-sm text-foreground">
                                        {new Date(details.equipment.created_at).toLocaleDateString("pt-BR")}
                                    </p>
                                </div>

                                <div className="rounded-md border border-border bg-background p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                        Ordens Vinculadas
                                    </p>
                                    <p className="mt-1 font-mono tabular-nums text-xs sm:text-sm font-bold text-foreground">
                                        {details.serviceOrders.length}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Seção das Ordens Vinculadas */}
                        <section className="rounded-lg border border-border bg-surface p-4 sm:p-5 space-y-3.5">
                            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                                    Ordens de Serviço (<span className="font-mono tabular-nums text-foreground">{details.serviceOrders.length}</span>)
                                </h2>

                                <Link
                                    href="/ordens"
                                    className="rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground transition hover:opacity-90 shrink-0"
                                >
                                    + Nova Ordem
                                </Link>
                            </div>

                            {details.serviceOrders.length === 0 ? (
                                <p className="text-xs text-muted py-3">
                                    Nenhuma ordem de serviço vinculada a este equipamento.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {details.serviceOrders.map((order) => (
                                        <article
                                            key={order.id}
                                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-md border border-border bg-background p-3 transition-colors hover:border-border-strong"
                                        >
                                            <div className="min-w-0 space-y-0.5">
                                                <h3 className="text-xs sm:text-sm font-semibold text-foreground">
                                                    {order.title}
                                                </h3>

                                                <p className="text-[11px] text-muted">
                                                    Criada em{" "}
                                                    <span className="font-mono tabular-nums">
                                                        {new Date(order.created_at).toLocaleDateString("pt-BR")}
                                                    </span>
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto shrink-0">
                                                <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${serviceOrderStatusStyles[order.status]}`}>
                                                    {serviceOrderStatusLabels[order.status]}
                                                </span>

                                                <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${serviceOrderPriorityStyles[order.priority]}`}>
                                                    {serviceOrderPriorityLabels[order.priority]}
                                                </span>

                                                <Link
                                                    href={`/ordens/${order.id}`}
                                                    className="text-xs font-semibold text-foreground hover:underline px-1"
                                                >
                                                    Detalhes
                                                </Link>
                                            </div>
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
