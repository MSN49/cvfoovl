import { useRef, useState } from "react";
import { UploadCloud, FileText, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { extractFileText, validateUpload } from "@/lib/export";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CvUploader({
  onText,
  busy,
  hint = "Tarik file ke sini atau klik untuk memilih (PDF / DOCX, maks 10 MB)",
}: {
  onText: (text: string, fileName: string) => void;
  busy?: boolean;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [reading, setReading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handle = async (file: File | undefined) => {
    if (!file) return;
    const err = validateUpload(file);
    if (err) {
      toast.error(err);
      return;
    }
    setReading(true);
    try {
      const text = await extractFileText(file);
      if (text.trim().length < 30) throw new Error("Teks tidak terbaca. Pastikan CV bukan hasil scan gambar.");
      setFileName(file.name);
      onText(text, file.name);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal membaca file.");
    } finally {
      setReading(false);
    }
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void handle(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors",
          drag ? "border-primary bg-primary-soft" : "border-border hover:border-primary/50 hover:bg-muted/50",
        )}
      >
        {reading || busy ? (
          <Loader2 className="size-8 animate-spin text-primary" />
        ) : (
          <UploadCloud className="size-8 text-primary" />
        )}
        <p className="mt-3 text-sm font-medium">Unggah CV Anda</p>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => void handle(e.target.files?.[0])}
        />
      </div>
      {fileName && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
          <FileText className="size-4 text-primary" />
          <span className="truncate">{fileName}</span>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto size-7"
            aria-label="Hapus file"
            onClick={() => setFileName(null)}
          >
            <X className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
