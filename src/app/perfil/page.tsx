'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';

type Profile = {
    id: string;
    email: string;
    full_name: string | null;
    phone: string | null;
    role: string | null;
    created_at: string;
};

export default function PerfilPage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        let ignore = false;

        async function loadProfile() {
            try {
                const response = await fetch('/api/profile');
                const result = await response.json();

                if (ignore) return;

                if (!response.ok) {
                    throw new Error(result.error ?? 'Erro ao carregar perfil.');
                }

                const p = result.profile as Profile;
                setProfile(p);
                setFullName(p.full_name ?? '');
                setPhone(p.phone ?? '');
                setRole(p.role ?? '');
            } catch {
                if (!ignore) setErrorMessage('Não foi possível carregar seus dados.');
            } finally {
                if (!ignore) setIsLoading(false);
            }
        }

        void loadProfile();
        return () => { ignore = true; };
    }, []);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');

        try {
            setIsSaving(true);

            const response = await fetch('/api/profile', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: fullName.trim(),
                    phone: phone.trim(),
                    role: role.trim(),
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error ?? 'Erro ao salvar alterações.');
            }

            setProfile(result.profile);
            setSuccessMessage('Dados atualizados com sucesso.');
            toast.success('Dados atualizados com sucesso.');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Erro ao salvar alterações.';
            setErrorMessage(message);
            toast.error(message);
        } finally {
            setIsSaving(false);
        }
    }

    function formatDate(dateStr: string) {
        return new Date(dateStr).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    }

    const userInitial = (fullName || profile?.email || 'U').charAt(0).toUpperCase();

    if (isLoading) {
        return (
            <AppShell>
                <section className="mx-auto max-w-xl px-4 py-6 sm:px-6 sm:py-8 space-y-4">
                    <div className="h-6 w-32 rounded bg-surface-subtle animate-pulse" />
                    <div className="rounded-lg border border-border bg-surface p-5 space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-8 rounded bg-surface-subtle animate-pulse" />
                        ))}
                    </div>
                </section>
            </AppShell>
        );
    }

    if (errorMessage && !profile) {
        return (
            <AppShell>
                <section className="mx-auto max-w-xl px-4 py-6 sm:px-6 sm:py-8">
                    <div className="rounded-lg border border-danger/35 bg-danger/12 p-4">
                        <p className="text-xs sm:text-sm text-danger-text">{errorMessage}</p>
                    </div>
                </section>
            </AppShell>
        );
    }

    return (
        <AppShell>
            <section className="mx-auto max-w-xl px-4 py-5 sm:px-6 sm:py-6 space-y-5">
                {/* Header de Perfil */}
                <div className="flex items-center gap-3 border-b border-border pb-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
                        {userInitial}
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">Meu Perfil</h1>
                        <p className="text-xs text-muted">Informações da sua conta e cargo.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-surface p-4 sm:p-5 space-y-4">
                    <div className="space-y-3.5">
                        {/* Nome */}
                        <div>
                            <label htmlFor="fullName" className="block text-xs font-medium text-muted mb-1">
                                Nome completo
                            </label>
                            <input
                                id="fullName"
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Seu nome"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs sm:text-sm text-foreground outline-none transition placeholder:text-muted focus:border-foreground"
                            />
                        </div>

                        {/* Cargo */}
                        <div>
                            <label htmlFor="role" className="block text-xs font-medium text-muted mb-1">
                                Cargo / Função
                            </label>
                            <input
                                id="role"
                                type="text"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                placeholder="Ex: Gestor de Manutenção"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs sm:text-sm text-foreground outline-none transition placeholder:text-muted focus:border-foreground"
                            />
                        </div>

                        {/* Telefone */}
                        <div>
                            <label htmlFor="phone" className="block text-xs font-medium text-muted mb-1">
                                Telefone
                            </label>
                            <input
                                id="phone"
                                type="text"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="Ex: (11) 99999-8888"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs sm:text-sm text-foreground outline-none transition placeholder:text-muted focus:border-foreground"
                            />
                        </div>

                        <hr className="border-border my-2" />

                        {/* Email (read-only) */}
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-muted mb-1">
                                E-mail (autenticação)
                            </label>
                            <input
                                id="email"
                                type="text"
                                value={profile?.email ?? ''}
                                readOnly
                                className="w-full rounded-md border border-border bg-surface-subtle px-3 py-2 text-xs sm:text-sm text-muted outline-none cursor-not-allowed"
                            />
                        </div>

                        {/* Data de criação (read-only) */}
                        <div>
                            <label htmlFor="createdAt" className="block text-xs font-medium text-muted mb-1">
                                Membro desde
                            </label>
                            <input
                                id="createdAt"
                                type="text"
                                value={profile?.created_at ? formatDate(profile.created_at) : ''}
                                readOnly
                                className="w-full rounded-md border border-border bg-surface-subtle px-3 py-2 font-mono text-xs sm:text-sm text-muted outline-none cursor-not-allowed"
                            />
                        </div>
                    </div>

                    {/* Mensagens de feedback */}
                    {successMessage && (
                        <div className="rounded-md border border-success/35 bg-success/12 p-3 text-xs text-success-text">
                            {successMessage}
                        </div>
                    )}

                    {errorMessage && profile && (
                        <div className="rounded-md border border-danger/35 bg-danger/12 p-3 text-xs text-danger-text">
                            {errorMessage}
                        </div>
                    )}

                    {/* Botão salvar */}
                    <div className="pt-2 flex justify-end">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
                        >
                            {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                </form>
            </section>
        </AppShell>
    );
}
