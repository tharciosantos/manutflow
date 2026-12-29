import type { EquipmentStatus } from "@/types/equipment";

export type EquipmentStatusFilterValue = "all" | EquipmentStatus;

export const equipmentStatusLabels: Record<EquipmentStatus, string> = {
    active: "Ativo",
    inactive: "Inativo",
    maintenance: "Em manutenção",
};

export const equipmentStatusSearchLabels: Record<EquipmentStatus, string> = {
    active: "ativo",
    inactive: "inativo",
    maintenance: "em manutenção",
};

export const equipmentStatusStyles: Record<EquipmentStatus, string> = {
    active: "border-success/35 bg-success/12 text-success-text",
    inactive: "border-border bg-surface-subtle text-muted",
    maintenance: "border-warning/35 bg-warning/12 text-warning-text",
};

export const equipmentStatusFilterOptions: Array<{
    value: EquipmentStatusFilterValue;
    label: string;
}> = [
        { value: "all", label: "Todos" },
        { value: "active", label: "Ativos" },
        { value: "inactive", label: "Inativos" },
        { value: "maintenance", label: "Em manutenção" },
    ];