"use client";

import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  id?: string;
  ariaLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  triggerClassName?: string;
  /**
   * Dentro de `<dialog>` nativo (`Modal`), o top-layer fica acima de portais em
   * `document.body`. Passe `portal={false}` em formulários dentro de modais.
   */
  portal?: boolean;
};

export function Select({
  value,
  onValueChange,
  options,
  id,
  ariaLabel,
  placeholder,
  disabled,
  triggerClassName = "",
  portal = true,
}: SelectProps) {
  const content = (
    <RadixSelect.Content
      position="popper"
      sideOffset={4}
      className="z-50 max-h-64 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-surface text-foreground shadow-lg"
    >
      <RadixSelect.Viewport className="p-1">
        {options.map((option) => (
          <RadixSelect.Item
            key={option.value}
            value={option.value}
            className="relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-7 pr-2.5 text-xs text-foreground outline-none data-[highlighted]:bg-surface-subtle data-[highlighted]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
          >
            <RadixSelect.ItemIndicator className="absolute left-2 inline-flex items-center justify-center text-foreground">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </RadixSelect.ItemIndicator>
            <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
          </RadixSelect.Item>
        ))}
      </RadixSelect.Viewport>
    </RadixSelect.Content>
  );

  return (
    <RadixSelect.Root
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <RadixSelect.Trigger
        id={id}
        aria-label={ariaLabel}
        className={`inline-flex items-center justify-between gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none transition focus:border-foreground disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${triggerClassName}`}
      >
        <span className="truncate">
          <RadixSelect.Value placeholder={placeholder} />
        </span>
        <RadixSelect.Icon asChild>
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 opacity-70"
            aria-hidden="true"
          />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>

      {portal ? <RadixSelect.Portal>{content}</RadixSelect.Portal> : content}
    </RadixSelect.Root>
  );
}
