// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ServiceOrderList } from "../service-order-list";
import type { ServiceOrder } from "@/types/service-order";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/components/ui/modal", () => ({
  Modal: () => null,
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const sampleOrders: ServiceOrder[] = [
  {
    id: "os-1",
    user_id: "user-1",
    title: "Troca de vedação hidráulica",
    description: "Vazamento intermitente na válvula.",
    status: "open",
    priority: "critical",
    due_date: "2026-10-30",
    created_at: "2026-08-18T15:14:00Z",
    equipment_id: "eq-1",
    equipment: {
      id: "eq-1",
      name: "Injetora Sandretto 250T",
      patrimony_code: "INJ-004",
      location: "Termoplásticos",
      status: "active",
    },
    history: [],
  },
];

describe("ServiceOrderList", () => {
  it("renderiza tabela densa no desktop e permite trocar status inline", async () => {
    const onRefresh = vi.fn().mockResolvedValue(undefined);
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ServiceOrderList
        orders={sampleOrders}
        totalOrders={1}
        searchTerm=""
        hasActiveFilters={false}
        isLoading={false}
        errorMessage=""
        onRefresh={onRefresh}
        page={1}
        totalPages={1}
        limit={10}
        onPageChange={vi.fn()}
        onLimitChange={vi.fn()}
        onCreateOrder={vi.fn()}
      />,
    );

    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: "Ordem" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Equipamento" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Status" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Prioridade" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Prazo" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Ações" })).toBeInTheDocument();

    expect(within(table).getByText("INJ-004")).toBeInTheDocument();
    expect(within(table).getByText("Crítica")).toBeInTheDocument();

    const statusSelect = within(table).getByRole("combobox", {
      name: "Alterar status da ordem Troca de vedação hidráulica",
    });
    fireEvent.click(statusSelect);
    fireEvent.click(screen.getByRole("option", { name: "Em andamento" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/service-orders/os-1",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ status: "in_progress" }),
        }),
      );
      expect(onRefresh).toHaveBeenCalledTimes(1);
    });
  });
});
