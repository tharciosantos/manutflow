"use client";

import { Suspense, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export default function LoginPage() {
    return (
        <Suspense fallback={<LoginSkeleton />}>
            <LoginForm />
        </Suspense>
    );
}

function LoginSkeleton() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4 font-sans">
            <div className="w-full max-w-sm p-6 bg-surface border border-border rounded-xl space-y-4">
                <div className="h-6 w-32 bg-surface-subtle rounded animate-pulse mx-auto" />
                <div className="h-4 w-48 bg-surface-subtle rounded animate-pulse mx-auto" />
            </div>
        </div>
    );
}

function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();
    const searchParams = useSearchParams();
    const redirectTo = getSafeRedirectPath(searchParams.get("redirect"));

    // AUD-05: a sessão da demo é criada no servidor (/api/demo-login).
    // A senha não existe mais neste arquivo — nada sensível vai para o bundle.
    const handleDemoLogin = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/demo-login", { method: "POST" });

            if (!response.ok) {
                const result = (await response.json().catch(() => ({}))) as { error?: string };
                setError(result.error ?? "Demonstração indisponível no momento.");
                setLoading(false);
                return;
            }

            router.push(redirectTo);
            router.refresh();
        } catch {
            setError("Não foi possível conectar. Verifique sua rede e tente novamente.");
            setLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
            setError("E-mail ou senha incorretos");
            setLoading(false);
            return;
        }

        router.push(redirectTo);
        router.refresh();
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center bg-background px-4 py-12 font-sans text-foreground transition-colors">
            {/* Theme switcher floating */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
                <ThemeSwitcher />
            </div>

            {/* Card Principal */}
            <div className="w-full max-w-sm p-6 sm:p-7 bg-surface border border-border rounded-xl">
                <div className="text-center mb-6">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-black tracking-tighter mb-2">
                        MF
                    </span>
                    <h1 className="text-xl font-bold text-foreground tracking-tight">
                        ManutFlow
                    </h1>
                    <p className="text-muted text-xs mt-0.5">Gestão de ativos e ordens de manutenção.</p>
                </div>

                {/* Demo Quick Access */}
                <div className="mb-5 p-3.5 bg-background border border-border rounded-lg space-y-2">
                    <p className="text-[11px] text-muted font-medium">
                        Ambiente de demonstração com dados de teste:
                    </p>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={handleDemoLogin}
                        className="w-full py-2 px-3 bg-surface hover:bg-surface-subtle border border-border hover:border-border-strong rounded-md text-foreground font-semibold text-xs transition-colors cursor-pointer disabled:opacity-60"
                    >
                        Acessar como Gestor (Demo)
                    </button>
                </div>

                <form onSubmit={handleLogin} className="space-y-3.5">
                    <div>
                        <label htmlFor="login-email" className="block text-xs font-medium text-muted mb-1">
                            E-mail
                        </label>
                        <input
                            id="login-email"
                            name="email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            placeholder="seu@email.com"
                            autoComplete="email"
                            className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted focus:outline-none focus:border-foreground text-xs sm:text-sm transition-colors"
                        />
                    </div>

                    <div>
                        <label htmlFor="login-password" className="block text-xs font-medium text-muted mb-1">
                            Senha
                        </label>
                        <div className="relative">
                            <input
                                id="login-password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                autoComplete="current-password"
                                className="w-full pl-3 pr-16 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted focus:outline-none focus:border-foreground text-xs sm:text-sm transition-colors"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-foreground cursor-pointer"
                            >
                                {showPassword ? "Ocultar" : "Mostrar"}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="text-danger-text text-xs bg-danger/12 border border-danger/35 rounded-md px-3 py-2 text-center">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2 bg-primary hover:opacity-90 disabled:opacity-60 text-primary-foreground font-semibold text-xs sm:text-sm rounded-md transition-opacity mt-2 cursor-pointer"
                    >
                        {loading ? "Entrando..." : "Entrar"}
                    </button>
                </form>

                <div className="mt-5 text-center">
                    <p className="text-muted text-xs">
                        Não tem uma conta?{" "}
                        <Link href="/register" className="text-foreground font-semibold hover:underline">
                            Cadastre-se
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
