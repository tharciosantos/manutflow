import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingHeader } from "./landing-header";
import { DemoMaintenanceFlow } from "./demo-maintenance-flow";
import { FeatureCard } from "./feature-card";

/**
 * AUD-07: a landing era renderizada dentro de um `page.tsx` client component,
 * que devolvia "Carregando..." durante o `getUser()` do browser. O HTML inicial
 * entregue ao visitante (e ao crawler) era um spinner, apesar de a página ser
 * totalmente estática. Extraída para cá, ela é renderizada no servidor e chega
 * completa no primeiro byte.
 *
 * O `DemoMaintenanceFlow` continua sendo client: tem estado próprio para o
 * simulador e é o único pedaço da landing que precisa de JS.
 */
export function LandingPage() {
    return (
        <div className="min-h-screen flex flex-col justify-between bg-background text-foreground font-sans transition-colors">
            <LandingHeader />

            <main className="flex-1 flex flex-col justify-center px-4 py-8 sm:px-6 md:py-12 max-w-6xl mx-auto w-full space-y-10">
                <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="space-y-4">
                        <span className="inline-block rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted">
                            Gestão de Manutenção Industrial
                        </span>

                        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-tight tracking-tight text-foreground">
                            Controle total de ativos, ordens e prazos em tempo real.
                        </h1>

                        <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl">
                            Monitore a disponibilidade dos equipamentos da fábrica, faça a triagem
                            de ordens preventivas e corretivas e acompanhe o histórico de auditoria.
                        </p>

                        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <Link
                                href="/register"
                                className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 active:scale-95 text-center"
                            >
                                <span>Criar Conta</span>
                                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                            </Link>

                            <Link
                                href="/login"
                                className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-border-strong hover:bg-surface-subtle active:scale-95 text-center"
                            >
                                <span>Acessar Demonstração (1-Clique)</span>
                            </Link>
                        </div>
                    </div>

                    <div className="w-full">
                        <DemoMaintenanceFlow />
                    </div>
                </section>

                <section className="space-y-3 pt-4 border-t border-border">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Capacidades da Plataforma
                    </h2>

                    <div className="grid gap-3 sm:grid-cols-3">
                        <FeatureCard
                            tag="Ativos"
                            title="Cadastro & Patrimônio"
                            description="Registro de máquinas, tags de patrimônio, fotos, localização na planta e status operacional."
                        />

                        <FeatureCard
                            tag="SLAs"
                            title="Controle de Prazos"
                            description="Filtros dedicados para ordens atrasadas, vencendo no dia e planejamento da semana."
                        />

                        <FeatureCard
                            tag="Auditoria"
                            title="Rastreabilidade"
                            description="Histórico completo de transições de status com notas técnicas e registro de responsáveis."
                        />
                    </div>
                </section>
            </main>

            <footer className="border-t border-border bg-surface py-4 text-xs text-muted">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
                    <span>ManutFlow © <span className="font-mono tabular-nums">{new Date().getFullYear()}</span> — Plataforma de Manutenção Industrial</span>
                    <span className="text-muted">Desenvolvido por Tharcio Santos</span>
                </div>
            </footer>
        </div>
    );
}
