// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppToaster } from "../toaster";

let mockResolvedTheme: string | undefined = "dark";

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: mockResolvedTheme,
  }),
}));

vi.mock("sonner", () => ({
  Toaster: ({
    theme,
    position,
  }: {
    theme?: string;
    position?: string;
  }) => (
    <div
      data-testid="sonner-toaster"
      data-theme={theme}
      data-position={position}
    />
  ),
}));

describe("AppToaster", () => {
  it("usa tema escuro por padrão quando resolvedTheme é dark", () => {
    mockResolvedTheme = "dark";
    render(<AppToaster />);

    const toaster = screen.getByTestId("sonner-toaster");
    expect(toaster).toHaveAttribute("data-theme", "dark");
    expect(toaster).toHaveAttribute("data-position", "bottom-right");
  });

  it("sincroniza com o tema claro quando resolvedTheme é light", () => {
    mockResolvedTheme = "light";
    render(<AppToaster />);

    expect(screen.getByTestId("sonner-toaster")).toHaveAttribute(
      "data-theme",
      "light",
    );
  });

  it("faz fallback para dark quando resolvedTheme ainda está indefinido", () => {
    mockResolvedTheme = undefined;
    render(<AppToaster />);

    expect(screen.getByTestId("sonner-toaster")).toHaveAttribute(
      "data-theme",
      "dark",
    );
  });
});
