'use client';

import { Suspense, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ServiceOrderPageContent } from '@/features/service-orders/service-order-page-content';
import { Plus } from 'lucide-react';

export default function OrdensPage() {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  return (
    <AppShell>
      <section className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">Ordens de Serviço</h1>
            <p className="mt-0.5 text-xs text-muted">
              Controle de status, prazos de execução e auditoria de manutenções.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsFormModalOpen(true)}
            className="inline-flex shrink-0 self-start sm:self-auto items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90 active:scale-95 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            Nova Ordem
          </button>
        </div>
        <Suspense
          fallback={(
            <div className="rounded-lg border border-border bg-surface p-6 animate-pulse">
              <p className="text-xs text-muted">Carregando ordens de serviço...</p>
            </div>
          )}
        >
          <ServiceOrderPageContent
            isFormModalOpen={isFormModalOpen}
            setIsFormModalOpen={setIsFormModalOpen}
          />
        </Suspense>
      </section>
    </AppShell>
  );
}
