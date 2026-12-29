"use client";

import { useEffect, useState } from "react";
import { Play, Pause } from "lucide-react";

const flowSteps = [
    {
        id: "open",
        orderNumber: "OS #204",
        statusLabel: "Aberta",
        statusBadgeClass: "border-border-strong bg-surface-subtle text-foreground",
        equipmentName: "Compressor Parafuso 50HP",
        patrimonyCode: "COMP-001",
        location: "Linha de Montagem B",
        priorityLabel: "Crítica",
        deadlineText: "Vence hoje",
        title: "Vibração excessiva e ruído anormal no mancal",
        description: "Operador relatou aquecimento anormal e oscilação de pressão no circuito principal.",
        actorLabel: "Origem",
        actorName: "Supervisão de Produção",
    },
    {
        id: "in_progress",
        orderNumber: "OS #204",
        statusLabel: "Em Andamento",
        statusBadgeClass: "border-warning/35 bg-warning/12 text-warning-text",
        equipmentName: "Compressor Parafuso 50HP",
        patrimonyCode: "COMP-001",
        location: "Linha de Montagem B",
        priorityLabel: "Crítica",
        deadlineText: "Em execução",
        title: "Substituição de rolamento e alinhamento a laser",
        description: "Mancal desmontado. Instalado novo conjunto de rolamentos SKF e troca de lubrificante sintético.",
        actorLabel: "Responsável",
        actorName: "Carlos Silva (Mecânica)",
    },
    {
        id: "closed",
        orderNumber: "OS #204",
        statusLabel: "Concluída",
        statusBadgeClass: "border-success/35 bg-success/12 text-success-text",
        equipmentName: "Compressor Parafuso 50HP",
        patrimonyCode: "COMP-001",
        location: "Linha de Montagem B",
        priorityLabel: "Crítica",
        deadlineText: "Finalizada no prazo",
        title: "Testes de vibração aprovados e ativo liberado",
        description: "Vibração normalizada (< 1.1 mm/s). Equipamento reativado e liberado para a produção plena.",
        actorLabel: "Homologado",
        actorName: "Gestor de Manutenção",
    },
];

export function DemoMaintenanceFlow() {
    const [currentStep, setCurrentStep] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(() => {
            setCurrentStep((prev) => (prev + 1) % flowSteps.length);
        }, 3200);

        return () => clearInterval(interval);
    }, [isPaused]);

    const active = flowSteps[currentStep];

    const togglePlay = () => setIsPaused(!isPaused);

    return (
        <section 
            aria-label="Demonstração interativa do fluxo de manutenção"
            className="relative mx-auto w-full max-w-lg"
        >
            {/* Card Interativo */}
            <div
                className="relative overflow-hidden rounded-xl border border-border bg-surface p-4 sm:p-5 transition-colors hover:border-border-strong space-y-4"
            >
                {/* Cabeçalho da Ordem */}
                <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-mono text-xs font-semibold text-foreground">
                                {active.orderNumber}
                            </span>
                            <span className="text-border-strong">·</span>
                            <span className="font-mono text-xs text-muted">
                                {active.patrimonyCode}
                            </span>
                            <span className="text-border-strong">·</span>
                            <span className="text-xs text-muted">
                                {active.location}
                            </span>
                        </div>

                        <h2 className="mt-1 text-sm sm:text-base font-semibold text-foreground">
                            {active.equipmentName}
                        </h2>
                    </div>

                    <span className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${active.statusBadgeClass}`}>
                        {active.statusLabel}
                    </span>
                </div>

                {/* Conteúdo Técnico */}
                <div className="space-y-1.5 py-0.5">
                    <p className="text-xs sm:text-sm font-semibold text-foreground">
                        {active.title}
                    </p>
                    <p className="text-xs text-muted leading-relaxed">
                        {active.description}
                    </p>
                </div>

                {/* Stepper das 3 Etapas */}
                <div className="pt-1">
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                        {flowSteps.map((step, idx) => {
                            const isCurrent = idx === currentStep;
                            const isPast = idx < currentStep;

                            return (
                                <button
                                    key={step.id}
                                    type="button"
                                    onClick={() => setCurrentStep(idx)}
                                    className={`rounded-md border px-1.5 py-1.5 text-center text-[11px] sm:text-xs font-medium transition-colors cursor-pointer truncate ${
                                        isCurrent
                                            ? "border-foreground bg-surface-subtle text-foreground font-semibold"
                                            : isPast
                                            ? "border-border-strong bg-background text-foreground"
                                            : "border-border bg-background text-muted hover:text-foreground"
                                    }`}
                                >
                                    <span className="font-mono tabular-nums">{idx + 1}.</span> {step.statusLabel}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Rodapé com Metadados */}
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                    <div className="text-muted truncate">
                        <span>{active.actorLabel}: </span>
                        <strong className="text-foreground font-medium">{active.actorName}</strong>
                    </div>

                    <div className="text-muted text-[11px] shrink-0">
                        {active.deadlineText}
                    </div>
                </div>
            </div>

            {/* Controle Sutil */}
            <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-muted">
                <span>Selecione uma etapa para simular</span>
                <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer"
                >
                    {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                    <span>{isPaused ? "Retomar" : "Pausar"}</span>
                </button>
            </div>
        </section>
    );
}
