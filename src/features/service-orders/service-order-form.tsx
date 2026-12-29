'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { EquipmentPicker } from './equipment-picker';

type ServiceOrderFormProps = {
    onCreated: () => Promise<void>;
    /** AUD-25: chamado pelo "Cancelar" quando o form vive dentro de um Modal. */
    onCancel?: () => void;
    inModal?: boolean;
};

const priorities = [
    { value: 'low', label: 'Baixa' },
    { value: 'medium', label: 'Média' },
    { value: 'high', label: 'Alta' },
    { value: 'critical', label: 'Crítica' },
];

export function ServiceOrderForm({ onCreated, onCancel, inModal }: ServiceOrderFormProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [equipmentId, setEquipmentId] = useState('');
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setErrorMessage('');
        setSuccessMessage('');

        if (!title.trim()) {
            setErrorMessage('Informe o título da ordem de serviço.');
            return;
        }

        if (!equipmentId) {
            setErrorMessage('Selecione um equipamento.');
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await fetch('/api/service-orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title,
                    description,
                    equipment_id: equipmentId,
                    priority,
                    due_date: dueDate || null,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erro ao cadastrar ordem de serviço.');
            }

            setTitle('');
            setDescription('');
            setEquipmentId('');
            setPriority('medium');
            setDueDate('');
            setSuccessMessage('Ordem de serviço cadastrada com sucesso.');
            toast.success('Ordem de serviço cadastrada com sucesso.');

            await onCreated();
        } catch (error) {
            if (error instanceof Error) {
                setErrorMessage(error.message);
                return;
            }

            setErrorMessage('Erro ao cadastrar ordem de serviço.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form
            id="service-order-form"
            onSubmit={handleSubmit}
            className={
                inModal
                    ? 'mt-2'
                    : 'scroll-mt-24 rounded-xl border border-border bg-surface p-4 sm:p-5'
            }
        >
            <div className={inModal ? 'mb-4' : 'mb-4 flex flex-col gap-2 sm:mb-5 sm:flex-row sm:items-start sm:justify-between'}>
                <div>
                    {!inModal && (
                        <>
                            <span className="inline-block rounded-md border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-muted">
                                Nova OS
                            </span>

                            <h2 className="mt-2.5 text-lg font-semibold text-foreground">
                                Abrir ordem de serviço
                            </h2>
                        </>
                    )}

                    <p className={`${inModal ? '' : 'mt-1'} text-xs sm:text-sm text-muted`}>
                        Registre uma solicitação de manutenção vinculada a um equipamento.
                    </p>
                </div>
            </div>

            <div className="grid gap-3.5">
                <div>
                    <label
                        htmlFor="title"
                        className="mb-1.5 block text-xs font-medium text-muted"
                    >
                        Título
                    </label>

                    <input
                        id="title"
                        type="text"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Ex: Troca de correia"
                        required
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-foreground"
                    />
                </div>

                {/* AUD-09: o picker ocupa a linha inteira. Nome e patrimônio do
                    ativo não cabem numa coluna estreita ao lado de prioridade e prazo. */}
                <div>
                    <EquipmentPicker
                        value={equipmentId}
                        onChange={setEquipmentId}
                        disabled={isSubmitting}
                    />
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="priority"
                            className="mb-1.5 block text-xs font-medium text-muted"
                        >
                            Prioridade
                        </label>

                        <select
                            id="priority"
                            value={priority}
                            onChange={(event) => setPriority(event.target.value)}
                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-foreground cursor-pointer"
                        >
                            {priorities.map((item) => (
                                <option key={item.value} value={item.value} className="bg-surface text-foreground">
                                    {item.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="due-date"
                            className="mb-1.5 block text-xs font-medium text-muted"
                        >
                            Prazo <span className="font-normal text-muted">(opcional)</span>
                        </label>

                        <input
                            id="due-date"
                            type="date"
                            value={dueDate}
                            onChange={(event) => setDueDate(event.target.value)}
                            className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none transition focus:border-foreground"
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="description"
                        className="mb-1.5 block text-xs font-medium text-muted"
                    >
                        Descrição
                    </label>

                    <textarea
                        id="description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Descreva o problema ou serviço necessário."
                        rows={4}
                        className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-foreground"
                    />
                </div>
            </div>

            {errorMessage && (
                <p className="mt-4 rounded-lg border border-danger/35 bg-danger/12 p-3 text-xs sm:text-sm text-danger-text">
                    {errorMessage}
                </p>
            )}

            {successMessage && (
                <p className="mt-4 rounded-lg border border-success/35 bg-success/12 p-3 text-xs sm:text-sm text-success-text">
                    {successMessage}
                </p>
            )}

            <div className="mt-5 flex justify-end gap-2.5">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs sm:text-sm font-medium text-foreground transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                    >
                        Cancelar
                    </button>
                )}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-lg bg-primary px-3.5 py-2 text-xs sm:text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                    {isSubmitting ? 'Cadastrando...' : 'Abrir ordem'}
                </button>
            </div>
        </form>
    );
}
