"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

/**
 * AUD-23: fronteira de erro da aplicação. Captura exceções de renderização e de
 * Server Components abaixo do layout raiz. Não registra nada no servidor por
 * queixa própria: no App Router o erro original chega ao log do servidor por
 * fora deste componente, e `logger` é server-only.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // A maioria dos erros nesta camada já foi logada pelo servidor. O `digest`
    // é o equivalente ao traceback no log e é o que correlaciona os dois.
    console.warn("[error-boundary]", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4 font-sans text-foreground">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-lg border border-danger/35 bg-danger/12 text-danger-text">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-semibold">Algo deu errado</h1>
        <p className="mt-3 text-sm text-muted">
          Não foi possível carregar esta página. Tente novamente — se o problema continuar,
          recarregue a aplicação.
        </p>

        {error.digest ? (
          <p className="mt-4 text-xs font-mono text-muted">
            Código do erro: {error.digest}
          </p>
        ) : null}

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Tentar novamente
          </button>
          <Link
            href="/"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Ir para o início
          </Link>
        </div>
      </div>
    </main>
  );
}
