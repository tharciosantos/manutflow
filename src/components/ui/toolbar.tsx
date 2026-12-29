'use client';

import { Search } from "lucide-react";

type ToolbarOption = {
  value: string;
  label: string;
};

type ToolbarFilter = {
  label: string;
  value: string;
  options: ToolbarOption[];
  onChange: (value: string) => void;
};

type ToolbarProps = {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: ToolbarFilter[];
  filterOptions?: ToolbarOption[];
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  filterLabel?: string;
};

export function Toolbar({
  searchPlaceholder = "Buscar...",
  searchValue,
  onSearchChange,
  filters,
  filterOptions,
  filterValue,
  onFilterChange,
  filterLabel,
}: ToolbarProps) {
  const activeFilters = filters ?? (
    filterOptions && filterValue !== undefined && onFilterChange
      ? [{
          label: filterLabel ?? "Filtrar",
          value: filterValue,
          options: filterOptions,
          onChange: onFilterChange,
        }]
      : []
  );

  const isSingleInlineFilter = activeFilters.length === 1;

  return (
    <div
      className={`rounded-lg border border-border bg-surface p-3 ${
        isSingleInlineFilter
          ? "flex flex-col gap-2.5 sm:flex-row sm:items-center"
          : "space-y-2.5"
      }`}
    >
      {/* Busca */}
      {searchPlaceholder && searchValue !== undefined && onSearchChange && (
        <div className={`relative ${isSingleInlineFilter ? "w-full sm:flex-1" : "w-full"}`}>
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="toolbar-search" className="sr-only">
            {searchPlaceholder}
          </label>
          <input
            id="toolbar-search"
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-md border border-border bg-background py-1.5 pl-9 pr-3 text-xs sm:text-sm text-foreground outline-none transition placeholder:text-muted focus:border-foreground"
          />
        </div>
      )}

      {/* Grid de Filtros */}
      {activeFilters.length > 0 && (
        <div className={isSingleInlineFilter ? "w-full sm:w-52 shrink-0" : "grid grid-cols-2 gap-2 sm:grid-cols-4"}>
          {activeFilters.map((filter) => (
            <div key={filter.label} className="relative">
              <label htmlFor={`filter-${filter.label}`} className="sr-only">
                {filter.label}
              </label>
              <select
                id={`filter-${filter.label}`}
                value={filter.value}
                onChange={(event) => filter.onChange(event.target.value)}
                className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none transition focus:border-foreground cursor-pointer"
                aria-label={filter.label}
              >
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value} className="bg-surface text-foreground">
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
