"use client";

import { useEffect, useId, useRef } from "react";
import { AlertCircle, AlertTriangle, Info, Loader2, X } from "lucide-react";

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  onConfirm?: () => void;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  variant?: "danger" | "warning" | "info";
  /** AUD-25: esconde o botão de fechar quando a própria tela dona do modal já expõe um "Cancelar". */
  hideClose?: boolean;
  /** AUD-25: id do título, para quem quiser elementos do children via aria-labelledby. */
  titleId?: string;
};

// Campos primeiro; botões só citam o rodapé ([data-modal-actions]), nunca o X.
const FOCUSABLE = [
  'input:not([type="hidden"]):not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[data-modal-actions] button:not([disabled])',
  '[href]',
].join(', ');

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  onConfirm,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  isLoading = false,
  variant = "danger",
  hideClose = false,
  titleId: titleIdProp,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const generatedTitleId = useId();
  const titleId = titleIdProp ?? `modal-title-${generatedTitleId}`;

  // Elemento que abriu o diálogo, para devolver o foco ao fechar.
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!isOpen) {
      dialog?.close();
      return;
    }

    if (dialog && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      // Foco no primeiro campo. O foco automático do <dialog> iria para o
      // botão de fechar, fora do formulário e logo antes do submit.
      const dialogFirst = dialog.querySelector<HTMLElement>(FOCUSABLE);
      const contentFirst = contentRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      (dialogFirst ?? contentFirst ?? dialog).focus();
    }
  }, [isOpen]);

  function handleBackdropClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current && !isLoading) {
      onClose();
    }
  }

  // O `cancel` nativo fecha o <dialog> direto pelo DOM, sem passar pelo
  // estado: o modal sairia da tela com `isOpen` ainda true e a próxima
  // abertura não chamaria showModal. Por isso o ESC é tratado aqui e segue o
  // mesmo caminho do backdrop, que deixa o dono do estado fechar.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    function handleCancel(event: Event) {
      event.preventDefault();
      if (!isLoading && !hideClose) onClose();
    }

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [isLoading, hideClose, onClose]);

  // AUD-25: o `close` nativo (ESC) também dispara depois de um onClose que
  // leva `isOpen` a false; nesse caso o foco já voltou ao elemento que abriu
  // o modal e não se mexe nele.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    function handleClose() {
      if (isOpen) return;
      if (document.activeElement === document.body) {
        openerRef.current?.focus();
      }
    }

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [isOpen]);

  const variantStyles = {
    danger: {
      icon: (
        <AlertTriangle className="h-5 w-5 text-danger-text" aria-hidden="true" />
      ),
      iconContainer: "border border-danger/35 bg-danger/12",
      confirmButton:
        "bg-danger text-danger-foreground hover:opacity-90 focus:ring-danger",
    },
    warning: {
      icon: (
        <AlertCircle className="h-5 w-5 text-warning-text" aria-hidden="true" />
      ),
      iconContainer: "border border-warning/35 bg-warning/12",
      confirmButton:
        "bg-warning text-warning-foreground hover:opacity-90 focus:ring-warning",
    },
    info: {
      icon: (
        <Info className="h-5 w-5 text-foreground" aria-hidden="true" />
      ),
      iconContainer: "border border-border bg-surface-subtle",
      confirmButton:
        "bg-primary text-primary-foreground hover:opacity-90 focus:ring-foreground",
    },
  };

  const styles = variantStyles[variant];

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      aria-labelledby={titleId}
      tabIndex={-1}
      className="fixed inset-0 m-auto h-fit max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-xs"
    >
      <div ref={contentRef} className="p-5">
        {!hideClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Fechar"
            className="absolute right-3.5 top-3.5 cursor-pointer rounded-md p-1.5 text-muted transition hover:bg-surface-subtle hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <div className="flex items-start gap-3.5">
          {!children && (
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${styles.iconContainer}`}>
              {styles.icon}
            </div>
          )}
          {/* O `pr-8` existe para o título não passar por baixo do X. Mas o
              `children` (formulários) compartilha este wrapper e herdava o
              recuo só à direita, jogando o form inteiro para a esquerda. Num
              modal com children o X fica no topo, acima da primeira linha do
              form, então o recuo não é necessário e o conteúdo fica simétrico. */}
          <div className={`min-w-0 flex-1 ${hideClose || children ? "" : "pr-8"}`}>
            <h2 id={titleId} className="text-base font-semibold text-foreground">{title}</h2>
            {description && (
              <p className="mt-1.5 text-xs sm:text-sm text-muted">{description}</p>
            )}
            {children}
          </div>
        </div>
      </div>

      {!children && (
        <div
          data-modal-actions
          className="flex flex-row items-center justify-end gap-2.5 border-t border-border bg-background/60 px-5 py-3.5"
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs sm:text-sm font-medium text-foreground transition hover:bg-surface-subtle active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${styles.confirmButton}`}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Processando...
            </span>
          ) : (
            confirmLabel
          )}
        </button>
        </div>
      )}
    </dialog>
  );
}
