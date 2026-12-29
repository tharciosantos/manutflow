// @vitest-environment jsdom

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CommandPalette } from "../command-palette";

const mockPush = vi.fn();
const mockSetTheme = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: "dark",
    setTheme: mockSetTheme,
  }),
}));

describe("CommandPalette", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockSetTheme.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("alterna abertura com Ctrl+K", () => {
    const onOpenChange = vi.fn();

    render(<CommandPalette open={false} onOpenChange={onOpenChange} />);

    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("navega para a rota escolhida e fecha o diálogo", () => {
    const onOpenChange = vi.fn();

    render(<CommandPalette open onOpenChange={onOpenChange} />);

    fireEvent.click(screen.getByText("Equipamentos"));

    expect(mockPush).toHaveBeenCalledWith("/equipamentos");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("busca equipamentos e ordens no servidor ao digitar termo", async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.startsWith("/api/equipments")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            equipments: [
              {
                id: "eq-99",
                name: "Compressor 50HP",
                patrimony_code: "COMP-099",
                location: "Linha B",
                status: "active",
              },
            ],
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          serviceOrders: [
            {
              id: "os-42",
              title: "Revisar compressor",
              status: "open",
            },
          ],
        }),
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const onOpenChange = vi.fn();
    render(<CommandPalette open onOpenChange={onOpenChange} />);

    fireEvent.change(
      screen.getByPlaceholderText("Buscar equipamento, patrimônio, OS ou página..."),
      { target: { value: "COMP" } },
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByText("Compressor 50HP")).toBeInTheDocument();
      expect(screen.getByText("COMP-099")).toBeInTheDocument();
      expect(screen.getByText("Revisar compressor")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Compressor 50HP"));
    expect(mockPush).toHaveBeenCalledWith("/equipamentos/eq-99");
  });
});
