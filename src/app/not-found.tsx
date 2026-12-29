import Link from "next/link";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";

/**
 * AUD-23: página 404 da aplicação. Antes, uma rota inexistente caía na tela
 * genérica do Next — fora do layout, do tema e da identidade do produto.
 * Componente de servidor: não precisa de estado nem de hooks.
 */
export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4 font-sans text-foreground">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-surface text-muted">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="font-mono text-sm font-semibold tracking-wide text-muted">404</p>
        <h1 className="mt-2 text-2xl font-semibold">Página não encontrada</h1>
        <p className="mt-3 text-sm text-muted">
          O endereço que você abriu não existe, foi movido ou não pertence à sua conta.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Ir para o início
          </Link>
          <Link
            href="/equipamentos"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Ver equipamentos
          </Link>
        </div>
      </div>
    </main>
  );
}
