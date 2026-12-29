// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ServiceOrderPageContent } from '../service-order-page-content';

vi.mock('../service-order-form', () => ({
    ServiceOrderForm: () => null,
}));

vi.mock('../service-order-list', () => ({
    ServiceOrderList: () => null,
}));

vi.mock('@/components/ui/modal', () => ({
    Modal: () => null,
}));

vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams(window.location.search),
}));

const emptyResponse = {
    serviceOrders: [],
    total: 0,
    page: 1,
    totalPages: 1,
};

describe('ServiceOrderPageContent', () => {
    beforeEach(() => {
        window.history.replaceState({}, '', '/ordens');
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => emptyResponse,
            }),
        );
    });

    it('combina busca, status, prioridade e prazo na requisição', async () => {
        render(
            <ServiceOrderPageContent
                isFormModalOpen={false}
                setIsFormModalOpen={vi.fn()}
            />,
        );

        await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

        fireEvent.change(screen.getByPlaceholderText('Buscar ordens...'), {
            target: { value: 'compressor' },
        });
        fireEvent.click(screen.getByRole('combobox', { name: 'Status' }));
        fireEvent.click(screen.getByRole('option', { name: 'Em andamento' }));

        fireEvent.click(screen.getByRole('combobox', { name: 'Prioridade' }));
        fireEvent.click(screen.getByRole('option', { name: 'Crítica' }));

        fireEvent.click(screen.getByRole('combobox', { name: 'Prazo' }));
        fireEvent.click(screen.getByRole('option', { name: 'Atrasadas' }));

        await waitFor(() => {
            expect(fetch).toHaveBeenLastCalledWith(
                '/api/service-orders?page=1&limit=10&q=compressor&status=in_progress&priority=critical&deadline=overdue',
            );
        });
    });

    it('aplica o filtro de prazo recebido pelo atalho do dashboard', async () => {
        window.history.replaceState(
            {},
            '',
            '/ordens?deadline=today&sort=due_asc',
        );

        render(
            <ServiceOrderPageContent
                isFormModalOpen={false}
                setIsFormModalOpen={vi.fn()}
            />,
        );

        await waitFor(() => {
            expect(screen.getByRole('combobox', { name: 'Prazo' })).toHaveTextContent('Vencem hoje');
            expect(screen.getByRole('combobox', { name: 'Ordenar' })).toHaveTextContent('Prazo mais próximo');
            expect(fetch).toHaveBeenLastCalledWith(
                '/api/service-orders?page=1&limit=10&deadline=today&sort=due_asc',
            );
        });
    });
});
