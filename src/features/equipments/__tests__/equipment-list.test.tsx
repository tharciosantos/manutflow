// @vitest-environment jsdom

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EquipmentList } from "../equipment-list";
import type { Equipment } from "@/types/equipment";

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

const sampleEquipments: Equipment[] = [
  {
    id: "eq-1",
    user_id: "user-1",
    name: "Compressor 50HP",
    patrimony_code: "COMP-001",
    location: "Linha B",
    status: "active",
    photo_url: null,
    created_at: "2026-08-01T10:00:00Z",
    updated_at: "2026-08-01T10:00:00Z",
  },
  {
    id: "eq-2",
    user_id: "user-1",
    name: "Torno CNC ROMI",
    patrimony_code: "USIN-002",
    location: "Usinagem",
    status: "maintenance",
    photo_url: null,
    created_at: "2026-08-02T10:00:00Z",
    updated_at: "2026-08-02T10:00:00Z",
  },
];

describe("EquipmentList", () => {
  it("renderiza tabela operacional no desktop com colunas, status e ações", () => {
    const onEditEquipment = vi.fn();

    render(
      <EquipmentList
        equipments={sampleEquipments}
        totalEquipments={2}
        searchTerm=""
        selectedStatus="all"
        isLoading={false}
        errorMessage=""
        onRefresh={vi.fn()}
        onEditEquipment={onEditEquipment}
        page={1}
        totalPages={1}
        limit={10}
        onPageChange={vi.fn()}
        onLimitChange={vi.fn()}
      />,
    );

    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: "Equipamento" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Patrimônio" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Localização" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Status" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Ações" })).toBeInTheDocument();

    expect(within(table).getByText("COMP-001")).toBeInTheDocument();
    expect(within(table).getByText("Ativo")).toBeInTheDocument();
    expect(within(table).getByText("Em manutenção")).toBeInTheDocument();

    const editButtons = within(table).getAllByRole("button", { name: "Editar" });
    fireEvent.click(editButtons[0]);
    expect(onEditEquipment).toHaveBeenCalledWith(sampleEquipments[0]);
  });
});
