import type {
    ServiceOrderPriority,
    ServiceOrderStatus,
} from '@/types/service-order';
import type { ServiceOrderDeadlineState } from './service-order-deadline';

export type ServiceOrderStatusFilterValue = ServiceOrderStatus | 'all';
export type ServiceOrderPriorityFilterValue = ServiceOrderPriority | 'all';
export type ServiceOrderDeadlineFilterValue =
    | 'all'
    | 'overdue'
    | 'today'
    | 'next_7_days'
    | 'without_due_date';

export const serviceOrderStatusLabels: Record<ServiceOrderStatus, string> = {
    open: 'Aberta',
    in_progress: 'Em andamento',
    closed: 'Fechada',
};

export const serviceOrderPriorityLabels: Record<ServiceOrderPriority, string> = {
    low: 'Baixa',
    medium: 'Média',
    high: 'Alta',
    critical: 'Crítica',
};

export const serviceOrderStatusStyles: Record<ServiceOrderStatus, string> = {
    open: 'border-border-strong bg-surface-subtle text-foreground',
    in_progress: 'border-warning/35 bg-warning/12 text-warning-text',
    closed: 'border-success/35 bg-success/12 text-success-text',
};

export const serviceOrderPriorityStyles: Record<ServiceOrderPriority, string> = {
    low: 'border-border bg-surface-subtle text-muted',
    medium: 'border-warning bg-transparent text-warning-text',
    high: 'border-warning bg-warning text-warning-foreground font-semibold',
    critical: 'border-danger bg-danger text-danger-foreground font-semibold',
};

export const serviceOrderDeadlineStyles: Record<ServiceOrderDeadlineState, string> = {
    none: 'border-border bg-transparent text-muted',
    overdue: 'border-danger/35 bg-danger/12 text-danger-text',
    today: 'border-warning/35 bg-warning/12 text-warning-text',
    upcoming: 'border-border bg-surface-subtle text-foreground',
    closed: 'border-border bg-surface-subtle text-muted',
};

export const serviceOrderStatusFilterOptions: Array<{
    value: ServiceOrderStatusFilterValue;
    label: string;
}> = [
        { value: 'all', label: 'Todas' },
        { value: 'open', label: 'Abertas' },
        { value: 'in_progress', label: 'Em andamento' },
        { value: 'closed', label: 'Fechadas' },
    ];

export const serviceOrderPriorityFilterOptions: Array<{
    value: ServiceOrderPriorityFilterValue;
    label: string;
}> = [
        { value: 'all', label: 'Todas' },
        { value: 'low', label: serviceOrderPriorityLabels.low },
        { value: 'medium', label: serviceOrderPriorityLabels.medium },
        { value: 'high', label: serviceOrderPriorityLabels.high },
        { value: 'critical', label: serviceOrderPriorityLabels.critical },
];

export const serviceOrderDeadlineFilterOptions: Array<{
    value: ServiceOrderDeadlineFilterValue;
    label: string;
}> = [
        { value: 'all', label: 'Todos os prazos' },
        { value: 'overdue', label: 'Atrasadas' },
        { value: 'today', label: 'Vencem hoje' },
        { value: 'next_7_days', label: 'Próximos 7 dias' },
        { value: 'without_due_date', label: 'Sem prazo' },
];
