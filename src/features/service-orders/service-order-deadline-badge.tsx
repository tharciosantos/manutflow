import { serviceOrderDeadlineStyles } from './service-order-config';
import {
    formatDateOnlyPtBr,
    getServiceOrderDeadlineInfo,
} from './service-order-deadline';
import type { ServiceOrderStatus } from '@/types/service-order';

type ServiceOrderDeadlineBadgeProps = {
    dueDate: string | null;
    status: ServiceOrderStatus;
};

export function ServiceOrderDeadlineBadge({
    dueDate,
    status,
}: ServiceOrderDeadlineBadgeProps) {
    const deadline = getServiceOrderDeadlineInfo(dueDate, status);
    const exactDate = dueDate ? `Prazo: ${formatDateOnlyPtBr(dueDate)}` : 'Ordem sem prazo';

    return (
        <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${serviceOrderDeadlineStyles[deadline.state]}`}
            title={exactDate}
        >
            {deadline.label}
        </span>
    );
}
