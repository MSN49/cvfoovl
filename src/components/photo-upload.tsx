import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { ImageUp, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

async function fileToCompressedDataUrl(file: File, max = 700): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Format gambar tidak didukung."));
    el.src = dataUrl;
  });
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.86);
}

export function PhotoUpload({
  value,
  onChange,
}: {
  value: string;
  onChange: (dataUrl: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        toast.error("File harus berupa gambar (JPG/PNG/WebP).");
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        toast.error("Ukuran foto maksimal 8 MB.");
        return;
      }
      setBusy(true);
      try {
        onChange(await fileToCompressedDataUrl(file));
        toast.success("Foto ditambahkan ke CV.");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Gagal memproses foto.");
      } finally {
        setBusy(false);
      }
    },
    [onChange],
  );

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="size-24 shrink-0 overflow-hidden rounded-full border bg-muted">
        {value ? (
          <img src={value} alt="Pratinjau foto CV" className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <ImageUp className="size-6" />
          </div>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex min-w-[220px] flex-1 cursor-pointer flex-col items-start gap-1 rounded-xl border border-dashed p-4 text-sm transition-colors",
          over ? "border-primary bg-primary-soft" : "hover:bg-muted",
        )}
      >
        <span className="flex items-center gap-2 font-medium">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ImageUp className="size-4" />}
          {value ? "Ganti foto" : "Unggah foto"}
        </span>
        <span className="text-xs text-muted-foreground">
          Klik atau seret gambar ke sini · JPG/PNG/WebP · maks 8 MB
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {value && (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
          <Trash2 className="mr-2 size-4" /> Hapus foto
        </Button>
      )}
    </div>
  );
}
