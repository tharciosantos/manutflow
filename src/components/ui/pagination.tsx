'use client';

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Select } from "@/components/ui/select";

const limitOptions = [
  { value: "10", label: "10/página" },
  { value: "20", label: "20/página" },
  { value: "50", label: "50/página" },
];

type PaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
};

export function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  if (totalPages <= 1 && total <= limit) {
    return null;
  }

  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <div className="flex items-center gap-2 text-xs text-muted">
        <span>
          Página <span className="font-mono tabular-nums text-foreground">{page}</span> de{" "}
          <span className="font-mono tabular-nums text-foreground">{totalPages}</span>
        </span>
        <span className="hidden sm:inline">—</span>
        <span className="hidden sm:inline">
          <span className="font-mono tabular-nums text-foreground">{total}</span>{" "}
          {total === 1 ? 'registro' : 'registros'} no total
        </span>

        <Select
          value={String(limit)}
          onValueChange={(value) => onLimitChange(Number(value))}
          options={limitOptions}
          ariaLabel="Itens por página"
          triggerClassName="ml-2 bg-surface px-2 py-1 font-mono"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Anterior
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          Próximo
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
