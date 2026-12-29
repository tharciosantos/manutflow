"use client";

import { FormEvent, useEffect, useState, useRef } from "react";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import type { Equipment } from "@/types/equipment";
import { EquipmentPhoto } from "@/components/ui/equipment-photo";

type EquipmentFormProps = {
  onEquipmentCreated: () => void;
  editingEquipment?: Equipment | null;
  onEditCancel?: () => void;
  inModal?: boolean;
};

type ApiResponse = {
  equipment?: unknown;
  error?: string;
};

type UploadedPhoto = {
  url: string | null;
  path: string | null;
};

export function EquipmentForm({ onEquipmentCreated, editingEquipment, onEditCancel, inModal }: EquipmentFormProps) {
  const [name, setName] = useState(editingEquipment?.name ?? "");
  const [patrimonyCode, setPatrimonyCode] = useState(editingEquipment?.patrimony_code ?? "");
  const [location, setLocation] = useState(editingEquipment?.location ?? "");
  const [status, setStatus] = useState(editingEquipment?.status ?? "active");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Upload states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    editingEquipment?.photo_url ?? null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditing = !!editingEquipment;
  const isBusy = isSubmitting || isUploading;

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Tipo de arquivo não permitido. Use JPEG, PNG ou WebP.');
      return;
    }

    // Validar tamanho (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Arquivo muito grande. O tamanho máximo é 5MB.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMessage('');
  }

  function handleRemovePhoto() {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function uploadPhoto(): Promise<UploadedPhoto> {
    if (!selectedFile) return { url: previewUrl, path: null };

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json() as { url?: string; path?: string; error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? 'Erro ao fazer upload da imagem.');
      }

      return {
        url: result.url ?? null,
        path: result.path ?? null,
      };
    } finally {
      setIsUploading(false);
    }
  }

  async function rollbackUploadedPhoto(path: string) {
    await fetch('/api/upload', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
    }).catch(() => undefined);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");
    let uploadedPhotoPath: string | null = null;

    try {
      // Faz upload da foto primeiro, se houver
      const uploadedPhoto = await uploadPhoto();
      const photoUrl = uploadedPhoto.url;
      uploadedPhotoPath = uploadedPhoto.path;

      const url = isEditing
        ? `/api/equipments/${editingEquipment!.id}`
        : "/api/equipments";
      const method = isEditing ? "PATCH" : "POST";

      const body: Record<string, unknown> = {
        name,
        patrimony_code: patrimonyCode,
        location,
        status,
      };

      // Só envia photo_url se houver foto nova ou se removeu a foto
      if (selectedFile || (!selectedFile && isEditing && !previewUrl && editingEquipment?.photo_url)) {
        body.photo_url = photoUrl;
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        throw new Error(result.error ?? `Erro ao ${isEditing ? 'atualizar' : 'cadastrar'} equipamento.`);
      }

      uploadedPhotoPath = null;

      if (!isEditing) {
        setName("");
        setPatrimonyCode("");
        setLocation("");
        setStatus("active");
        setSelectedFile(null);
        setPreviewUrl(null);
      }

      const message = isEditing
        ? "Equipamento atualizado com sucesso."
        : "Equipamento cadastrado com sucesso.";

      setSuccessMessage(message);
      toast.success(message);

      onEquipmentCreated();
    } catch (error) {
      if (uploadedPhotoPath) {
        await rollbackUploadedPhoto(uploadedPhotoPath);
      }

      const message =
        error instanceof Error
          ? error.message
          : `Erro inesperado ao ${isEditing ? 'atualizar' : 'cadastrar'} equipamento.`;

      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCancel() {
    if (!isEditing && !inModal) return;
    setName("");
    setPatrimonyCode("");
    setLocation("");
    setStatus("active");
    setSuccessMessage("");
    setErrorMessage("");
    setSelectedFile(null);
    setPreviewUrl(null);
    onEditCancel?.();
  }

  return (
    <form
      id="equipment-form"
      onSubmit={handleSubmit}
      className={
        inModal
          ? "mt-2"
          : "mt-6 scroll-mt-24 rounded-xl border border-border bg-surface p-4 sm:mt-8 sm:p-5"
      }
      aria-describedby="equipment-form-help equipment-form-feedback"
    >
      <div>
        {!inModal && (
          <>
            <span className="inline-block rounded-md border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-muted">
              {isEditing ? "Editar equipamento" : "Novo equipamento"}
            </span>

            <h2 className="mt-2.5 text-lg font-semibold text-foreground">
              {isEditing ? "Editar equipamento" : "Cadastrar equipamento"}
            </h2>
          </>
        )}

        <p className={`${inModal ? "" : "mt-1"} text-xs sm:text-sm text-muted`}>
          {isEditing
            ? `Editando: ${editingEquipment?.name}`
            : "Preencha os dados abaixo para adicionar um novo equipamento."}
        </p>
        <p id="equipment-form-help" className="mt-1 text-xs text-muted">
          Campos marcados com * são obrigatórios. A foto deve ser JPEG, PNG ou WebP de até 5 MB.
        </p>
      </div>

      {/* Nome ocupa a largura toda: é o campo que mais sofre em coluna
          estreita. Patrimônio e Localização dividem a segunda linha; Status
          fica ao lado do bloco de foto. Dois níveis de grid: `grid-cols-1`
          no pai colapsaria o `sm:grid-cols-2` do filho. */}
      <div className="mt-4 grid gap-3.5 sm:mt-5">
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-xs font-medium text-muted"
          >
            Nome do equipamento *
          </label>

          <input
            id="name"
            name="name"
            autoComplete="off"
            maxLength={255}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex: Motor Elétrico"
            required
            disabled={isBusy}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-foreground disabled:opacity-60"
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="patrimonyCode"
            className="mb-1.5 block text-xs font-medium text-muted"
          >
            Código de patrimônio *
          </label>

          <input
            id="patrimonyCode"
            name="patrimony_code"
            autoComplete="off"
            maxLength={100}
            type="text"
            value={patrimonyCode}
            onChange={(event) => setPatrimonyCode(event.target.value)}
            placeholder="Ex: MOTOR-001"
            required
            disabled={isBusy}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none transition placeholder:font-sans placeholder:text-muted focus:border-foreground disabled:opacity-60"
          />
        </div>

        <div>
          <label
            htmlFor="location"
            className="mb-1.5 block text-xs font-medium text-muted"
          >
            Localização *
          </label>

          <input
            id="location"
            name="location"
            autoComplete="organization"
            maxLength={255}
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Ex: Setor C"
            required
            disabled={isBusy}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-foreground disabled:opacity-60"
          />
        </div>

        <div className="sm:row-span-2">
          <label
            htmlFor="status"
            className="mb-1.5 block text-xs font-medium text-muted"
          >
            Status
          </label>

          <select
            id="status"
            name="status"
            value={status}
            disabled={isBusy}
            onChange={(event) => setStatus(event.target.value as Equipment['status'])}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-foreground cursor-pointer disabled:opacity-60"
          >
            <option value="active" className="bg-surface text-foreground">Ativo</option>
            <option value="inactive" className="bg-surface text-foreground">Inativo</option>
            <option value="maintenance" className="bg-surface text-foreground">Em manutenção</option>
          </select>
        </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
        {/* Upload de foto */}
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Foto do equipamento
          </label>

          {previewUrl ? (
            <div className="relative inline-block">
              <EquipmentPhoto
                src={previewUrl}
                alt={`Prévia da foto de ${name || "equipamento"}`}
                className="h-40 w-full rounded-lg border border-border object-cover"
              />
              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={isBusy}
                aria-label="Remover foto do equipamento"
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-danger text-xs font-bold text-danger-foreground transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border bg-background px-4 py-5 transition hover:border-border-strong hover:bg-surface-subtle">
              <Upload className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
              <span className="text-xs sm:text-sm text-muted">
                Clique para selecionar uma foto
              </span>
              <input
                ref={fileInputRef}
                id="equipment-photo"
                name="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isBusy}
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          )}
        </div>
        </div>
      </div>

      <div id="equipment-form-feedback" aria-live="polite" aria-atomic="true">
      {successMessage && (
        <p className="mt-4 rounded-lg border border-success/35 bg-success/12 p-3 text-xs sm:text-sm text-success-text">
          {successMessage}
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="mt-4 rounded-lg border border-danger/35 bg-danger/12 p-3 text-xs sm:text-sm text-danger-text">
          {errorMessage}
        </p>
      )}
      </div>

      <div className="mt-5 flex items-center justify-end gap-2.5">
        {(isEditing || inModal) && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={isBusy}
            className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs sm:text-sm font-medium text-foreground transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            Cancelar
          </button>
        )}

        <button
          type="submit"
          disabled={isBusy}
          className="rounded-lg bg-primary px-3.5 py-2 text-xs sm:text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isUploading
            ? "Enviando foto..."
            : isSubmitting
            ? (isEditing ? "Salvando..." : "Cadastrando...")
            : (isEditing ? "Salvar alterações" : "Cadastrar equipamento")}
        </button>
      </div>
    </form>
  );
}
