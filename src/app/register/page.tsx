"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (password.length < 6) {
            setError("A senha deve ter no mínimo 6 caracteres");
            setLoading(false);
            return;
        }

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName },
                emailRedirectTo: window.location.origin + "/auth/callback",
            },
        });

        if (error) {
            setError(error.message);
            setLoading(false);
            return;
        }

        router.push("/login?registered=true");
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
                        Criar Conta
                    </h1>
                    <p className="text-muted text-xs mt-0.5">Cadastre-se para gerenciar seus ativos industriais.</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-3.5">
                    <div>
                        <label htmlFor="reg-name" className="block text-xs font-medium text-muted mb-1">
                            Nome completo
                        </label>
                        <input
                            id="reg-name"
                            name="name"
                            type="text"
                            value={fullName}
                            onChange={e => setFullName(e.target.value)}
                            placeholder="Seu nome"
                            autoComplete="name"
                            className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted focus:outline-none focus:border-foreground text-xs sm:text-sm transition-colors"
                        />
                    </div>

                    <div>
                        <label htmlFor="reg-email" className="block text-xs font-medium text-muted mb-1">
                            E-mail
                        </label>
                        <input
                            id="reg-email"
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
                        <label htmlFor="reg-password" className="block text-xs font-medium text-muted mb-1">
                            Senha
                        </label>
                        <div className="relative">
                            <input
                                id="reg-password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                minLength={6}
                                placeholder="Mínimo 6 caracteres"
                                autoComplete="new-password"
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
                        {loading ? "Criando conta..." : "Criar Conta"}
                    </button>
                </form>

                <div className="mt-5 text-center">
                    <p className="text-muted text-xs">
                        Já possui uma conta?{" "}
                        <Link href="/login" className="text-foreground font-semibold hover:underline">
                            Faça login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}