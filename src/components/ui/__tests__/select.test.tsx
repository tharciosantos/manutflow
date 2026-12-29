// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Select } from "../select";

const options = [
  { value: "open", label: "Aberta" },
  { value: "in_progress", label: "Em andamento" },
  { value: "closed", label: "Fechada" },
];

describe("Select", () => {
  it("exibe o valor atual e chama onValueChange ao escolher uma opção", () => {
    const onValueChange = vi.fn();

    render(
      <Select
        value="open"
        onValueChange={onValueChange}
        options={options}
        ariaLabel="Status"
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Status" });
    expect(trigger).toHaveTextContent("Aberta");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("option", { name: "Em andamento" }));

    expect(onValueChange).toHaveBeenCalledWith("in_progress");
  });

  it("respeita estado disabled", () => {
    render(
      <Select
        value="open"
        onValueChange={vi.fn()}
        options={options}
        ariaLabel="Status"
        disabled
      />,
    );

    expect(screen.getByRole("combobox", { name: "Status" })).toBeDisabled();
  });
});
